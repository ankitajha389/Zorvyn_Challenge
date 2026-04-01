const ROLES = {
    ADMIN: "admin",
    ANALYST: "analyst",
    VIEWER: "viewer"
};

const ROLE_LEVELS = {
    [ROLES.ADMIN]: 3,
    [ROLES.ANALYST]: 2,
    [ROLES.VIEWER]: 1
};

const RECORD_TYPES = {
    INCOME: "income",
    EXPENSE: "expense"
};

module.exports = { ROLES, ROLE_LEVELS, RECORD_TYPES };
