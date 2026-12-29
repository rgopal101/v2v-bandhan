
import { pool, query } from "../db.js";

const SELECT_COLUMNS = `
    m.*,
    mm.name AS primary_menu,
    u.full_name AS added_by_name
`;

const WRITABLE = [
    "name",
    "link",
    "idmenu",
    "ord",
    "icon",
    "del"
];

const CREATE_FIELDS = [
    ...WRITABLE,
    "added_by"
];

const SEARCHABLE = [
    "m.name",
    "m.link",
    "m.icon"
];

// ========================================
// SCOPE
// ========================================

function scope(variant, userId) {

    return variant === "secondary"
        ? {
            sql: "m.idmenu > 0 AND m.del = 0",
            params: []
        }
        : {
            sql: "m.idmenu = 0 AND m.del = 0",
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
                data[field] === "" ? null : data[field]
            ])
    );

}

// ========================================
// JOINS
// ========================================

function joins() {

    return `
        LEFT JOIN tbl_menu mm
            ON mm.id = m.idmenu
            AND mm.del = 0

        LEFT JOIN tbl_user u
            ON u.id = m.added_by
    `;

}

// ========================================
// SEARCH AND WHERE
// ========================================

function whereFor(variant, userId, search = "") {

    const current = scope(variant, userId);

    const conditions = current.sql
        ? [current.sql]
        : [];

    const params = [...current.params];

    if (search && SEARCHABLE.length) {

        conditions.push(
            "(" +
            SEARCHABLE
                .map(field => `${field} LIKE ?`)
                .join(" OR ") +
            ")"
        );

        params.push(
            ...SEARCHABLE.map(() => `%${search}%`)
        );

    }

    return {
        sql: conditions.length
            ? " WHERE " + conditions.join(" AND ")
            : "",
        params
    };

}

// ========================================
// LIST MENUS
// ========================================

export async function list({
    variant,
    userId,
    search = "",
    limit = 25,
    offset = 0
}) {

    const where = whereFor(
        variant,
        userId,
        search.trim()
    );

    const safeLimit = Math.min(
        100,
        Math.max(1, Number(limit) || 25)
    );

    const safeOffset = Math.max(
        0,
        Number(offset) || 0
    );

    const [count, rows] = await Promise.all([

        // Total records
        query(
            `
            SELECT COUNT(*) AS total
            FROM tbl_menu m
            ${where.sql}
            `,
            where.params
        ),

        // Menu records with parent menu and user name
        query(
            `
            SELECT ${SELECT_COLUMNS}
            FROM tbl_menu m
            ${joins()}
            ${where.sql}
            ORDER BY m.id DESC
            LIMIT ${safeLimit}
            OFFSET ${safeOffset}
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
// GET MENU BY ID
// ========================================

export async function getById(id, variant, userId) {

    const current = scope(variant, userId);

    const where = current.sql
        ? ` WHERE m.id = ? AND ${current.sql}`
        : " WHERE m.id = ?";

    const rows = await query(
        `
        SELECT ${SELECT_COLUMNS}
        FROM tbl_menu m
        ${joins()}
        ${where}
        LIMIT 1
        `,
        [
            id,
            ...current.params
        ]
    );

    return rows[0] || null;

}

// ========================================
// CREATE MENU
// ========================================

export async function create(data) {

    const values = pick(data, CREATE_FIELDS);

    const fields = Object.keys(values);

    if (!fields.length) {
        return { id: null };
    }

    const [result] = await pool.execute(
        `
        INSERT INTO tbl_menu
        (
            ${fields.map(field => `\`${field}\``).join(",")}
        )
        VALUES
        (
            ${fields.map(() => "?").join(",")}
        )
        `,
        Object.values(values)
    );

    return {
        id: result.insertId
    };

}

// ========================================
// UPDATE MENU
// ========================================


export async function update(id, data, variant, userId) {
    const values = pick(data, WRITABLE);
    const fields = Object.keys(values);

    if (!fields.length) {
        return { affectedRows: 0 };
    }

    const current = scope(variant, userId);

    const where = current.sql
        ? ` WHERE m.id = ? AND ${current.sql}`
        : " WHERE m.id = ?";

    const [result] = await pool.execute(
        `
        UPDATE tbl_menu AS m
        SET ${fields
            .map(field => `m.\`${field}\` = ?`)
            .join(",")}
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

// export async function remove(id, variant, userId) {

//     const current = scope(variant, userId);

//     const where = current.sql
//         ? ` WHERE id = ? AND ${current.sql}`
//         : " WHERE id = ?";

//     const [result] = await pool.execute(
//         `
//         UPDATE tbl_menu
//         SET del = 1
//         ${where}
//         `,
//         [
//             id,
//             ...current.params
//         ]
//     );

//     return {
//         affectedRows: result.affectedRows
//     };

// }



export async function remove(id, variant, userId) {
    const current = scope(variant, userId);

    const where = current.sql
        ? ` WHERE m.id = ? AND ${current.sql}`
        : " WHERE m.id = ?";

    const [result] = await pool.execute(
        `
        UPDATE tbl_menu AS m
        SET m.del = 1
        ${where}
        `,
        [
            id,
            ...current.params
        ]
    );

    return {
        affectedRows: result.affectedRows
    };
}