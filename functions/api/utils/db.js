// functions/api/utils/db.js
export function getDB(context) {
    if (!context.env || !context.env.DB) {
        throw new Error("D1 binding DB not found");
    }
    return context.env.DB;
}
