import { pool, query } from '../db.js';

const SELECT_COLUMNS = `
    t.id,
    t.name,
    t.idtp,
    t.idc,
    t.ord,
    t.added_on,
    t.added_by,
    t.del,
    tt.name AS tag_type,
    u.full_name AS added_by_name
`;

const WRITABLE = [
    "name",
    "idtp",
    "idc",
    "ord",
    "del"
];

const CREATE_FIELDS = [
    ...WRITABLE,
    "added_by"
];

const SEARCHABLE = ["t.name"];

// ========================================
// SCOPE
// ========================================

function scope(variant, userId) {

    return variant === 'tag-type'
        ? {
            sql: 't.idtp = 0 AND t.del = 0',
            params: []
        }
        : {
            sql: 't.idtp != 0 AND t.del = 0',
            params: []
        };

}

// ========================================
// PICK WRITABLE FIELDS
// ========================================

function pick(data, fields) {

    return Object.fromEntries(
        fields
            .filter(field => Object.hasOwn(data, field))
            .map(field => [
                field,
                data[field] === '' ? null : data[field]
            ])
    );

}

// ========================================
// JOINS
// ========================================

function joins() {

    return `
        LEFT JOIN tbl_tags tt
            ON tt.id = t.idtp
            AND tt.del = 0

        LEFT JOIN tbl_user u
            ON u.id = t.added_by
    `;

}

// ========================================
// SEARCH AND WHERE
// ========================================

// function whereFor(variant, userId, search = '') {

//     const current = scope(variant, userId);

//     const conditions = current.sql
//         ? [current.sql]
//         : [];

//     const params = [...current.params];

//     if (search && SEARCHABLE.length) {

//         conditions.push(
//             '(' +
//             SEARCHABLE
//                 .map(field => `${field} LIKE ?`)
//                 .join(' OR ') +
//             ')'
//         );

//         params.push(
//             ...SEARCHABLE.map(() => `%${search}%`)
//         );

//     }

//     return {
//         sql: conditions.length
//             ? ' WHERE ' + conditions.join(' AND ')
//             : '',
//         params
//     };

// }



function whereFor(variant, userId, search = '', idtp = null) {
    const current = scope(variant, userId);

    const conditions = current.sql ? [current.sql] : [];
    const params = [...current.params];

    // Filter by specific tag type when provided
    if (idtp !== null && Number.isFinite(Number(idtp))) {
        conditions.push('t.idtp = ?');
        params.push(Number(idtp));
    }

    if (search && SEARCHABLE.length) {
        conditions.push(
            '(' +
            SEARCHABLE.map(field => `${field} LIKE ?`).join(' OR ') +
            ')'
        );

        params.push(...SEARCHABLE.map(() => `%${search}%`));
    }

    return {
        sql: conditions.length
            ? ' WHERE ' + conditions.join(' AND ')
            : '',
        params
    };
}


// ========================================
// LIST TAGS
// ========================================

export async function list({
    variant,
    userId,
    search = '',
    limit = 25,
    offset = 0,
    idtp = null
}) {
    const where = whereFor(
        variant,
        userId,
        search.trim(),
        idtp
    );

    // Keep the remaining existing list function unchanged.

    const [count, rows] = await Promise.all([

        // Total records
        query(
            `
            SELECT COUNT(*) AS total
            FROM tbl_tags t
            ${where.sql}
            `,
            where.params
        ),

        // Tag records with tag type and user name
        query(
            `
            SELECT ${SELECT_COLUMNS}
            FROM tbl_tags t
            ${joins()}
            ${where.sql}
            ORDER BY t.id DESC
            LIMIT ${Number(limit)}
            OFFSET ${Number(offset)}
            `,
            where.params
        )

    ]);

    return {
        rows,
        total: Number(count[0].total)
    };

}

// ========================================
// GET TAG BY ID
// ========================================

export async function getById(id, variant, userId) {

    const current = scope(variant, userId);

    const where = current.sql
        ? ` WHERE t.id = ? AND ${current.sql}`
        : ' WHERE t.id = ?';

    const rows = await query(
        `
        SELECT ${SELECT_COLUMNS}
        FROM tbl_tags t
        ${joins()}
        ${where}
        LIMIT 1
        `,
        [id, ...current.params]
    );

    return rows[0] || null;

}

// ========================================
// CREATE TAG
// ========================================

export async function create(data) {

    const values = pick(data, CREATE_FIELDS);

    const fields = Object.keys(values);

    if (!fields.length) {
        return { id: null };
    }

    const [result] = await pool.execute(
        `
        INSERT INTO tbl_tags
        (
            ${fields.map(field => `\`${field}\``).join(',')}
        )
        VALUES
        (
            ${fields.map(() => '?').join(',')}
        )
        `,
        Object.values(values)
    );

    return {
        id: result.insertId
    };

}

// ========================================
// UPDATE TAG
// ========================================

export async function update(id, data, variant, userId) {

    const values = pick(data, WRITABLE);

    const fields = Object.keys(values);

    if (!fields.length) {
        return { affectedRows: 0 };
    }

    const current = scope(variant, userId);

    const where = current.sql
        ? ` WHERE t.id = ? AND ${current.sql}`
        : ' WHERE t.id = ?';

    const [result] = await pool.execute(
        `
        UPDATE tbl_tags AS t
        SET ${fields
            .map(field => `t.\`${field}\` = ?`)
            .join(',')}
        ${where}
        `,
        [
            ...Object.values(values),
            id,
            ...current.params
        ]
    );

    return {
        affectedRows: result.affectedRows
    };

}

// ========================================
// SOFT DELETE
// ========================================

export async function remove(id, variant, userId) {

    const current = scope(variant, userId);

    const where = current.sql
        ? ` WHERE t.id = ? AND ${current.sql}`
        : ' WHERE t.id = ?';

    const [result] = await pool.execute(
        `
        UPDATE tbl_tags AS t
        SET t.del = 1
        ${where}
        `,
        [id, ...current.params]
    );

    return {
        affectedRows: result.affectedRows
    };

}