
import { pool, query } from '../db.js';

// ========================================
// SELECT COLUMNS
// ========================================

const SELECT_COLUMNS = `
    u.id,
    u.full_name,
    u.emp_code,
    u.mobile,
    u.email,
    u.doj,
    u.dob,
    u.addr,
    u.with_otp,
    u.id_gender,
    u.uname,
    u.profile_pic,
    u.del_status,
    u.active_status,
    u.last_login,
    u.added_by,
    u.added_on,
    added_user.full_name AS added_by_name
`;

// ========================================
// WRITABLE FIELDS
// ========================================

const WRITABLE = [
    "full_name",
    "emp_code",
    "mobile",
    "email",
    "doj",
    "dob",
    "addr",
    "with_otp",
    "id_gender",
    "uname",
    "profile_pic",
    "active_status"
];

const CREATE_FIELDS = [
    ...WRITABLE,
    "pass",
    "added_by",
    "del_status"
];

const SEARCHABLE = [
    "u.full_name",
    "u.emp_code",
    "u.mobile",
    "u.email",
    "u.uname"
];

// ========================================
// SCOPE
// ========================================

function scope(variant, userId) {
    return variant === 'deleted'
        ? {
            sql: 'u.del_status = 1',
            params: []
        }
        : {
            sql: 'u.del_status = 0',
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
        LEFT JOIN tbl_user AS added_user
            ON added_user.id = u.added_by
    `;
}

// ========================================
// SEARCH AND WHERE
// ========================================

function whereFor(variant, userId, search = '') {
    const current = scope(variant, userId);

    const conditions = current.sql
        ? [current.sql]
        : [];

    const params = [...current.params];

    if (search && SEARCHABLE.length) {
        conditions.push(
            '(' +
            SEARCHABLE
                .map(field => `${field} LIKE ?`)
                .join(' OR ') +
            ')'
        );

        params.push(
            ...SEARCHABLE.map(() => `%${search}%`)
        );
    }

    return {
        sql: conditions.length
            ? ' WHERE ' + conditions.join(' AND ')
            : '',
        params
    };
}

// ========================================
// LIST USERS
// ========================================

export async function list({
    variant,
    userId,
    search = '',
    limit = 25,
    offset = 0
}) {
    const where = whereFor(
        variant,
        userId,
        search.trim()
    );

    const [count, rows] = await Promise.all([

        // Total records
        query(
            `
            SELECT COUNT(*) AS total
            FROM tbl_user u
            ${where.sql}
            `,
            where.params
        ),

        // User records with added-by name
        query(
            `
            SELECT ${SELECT_COLUMNS}
            FROM tbl_user u
            ${joins()}
            ${where.sql}
            ORDER BY u.id DESC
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
// GET USER BY ID
// ========================================

export async function getById(id, variant, userId) {
    const current = scope(variant, userId);

    const where = current.sql
        ? ` WHERE u.id = ? AND ${current.sql}`
        : ' WHERE u.id = ?';

    const rows = await query(
        `
        SELECT ${SELECT_COLUMNS}
        FROM tbl_user u
        ${joins()}
        ${where}
        LIMIT 1
        `,
        [id, ...current.params]
    );

    return rows[0] || null;
}

// ========================================
// CREATE USER
// ========================================

export async function create(data) {
    const values = pick(data, CREATE_FIELDS);

    const fields = Object.keys(values);

    if (!fields.length) {
        return { id: null };
    }

    const [result] = await pool.execute(
        `
        INSERT INTO tbl_user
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
// UPDATE USER
// ========================================

export async function update(id, data, variant, userId) {
    const values = pick(data, WRITABLE);

    const fields = Object.keys(values);

    if (!fields.length) {
        return { affectedRows: 0 };
    }

    const current = scope(variant, userId);

    const [result] = await pool.execute(
        `
        UPDATE tbl_user AS u
        SET ${fields
            .map(field => `\`${field}\` = ?`)
            .join(', ')}
        WHERE u.id = ?
        AND ${current.sql}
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
// SOFT DELETE USER
// ========================================

export async function remove(id, variant, userId) {
    const current = scope(variant, userId);

    const [result] = await pool.execute(
        `
        UPDATE tbl_user AS u
        SET u.del_status = 1
        WHERE u.id = ?
        AND ${current.sql}
        `,
        [id, ...current.params]
    );

    return {
        affectedRows: result.affectedRows
    };
}
