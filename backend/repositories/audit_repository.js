/**
 * @file audit_repository.js
 * @brief Repositorio de persistencia para eventos de auditoría.
 * @project Bibliotech
 * @details Las transacciones que vinculan una eliminación con su evento de auditoría
 *          se gestionan con utils/dbutils/transaction.js.
 */

const db = require('../config/db');

/**
 * @class AuditRepository
 * @brief Persiste eventos críticos mediante Stored Procedures.
 */
class AuditRepository
{
    /**
     * @brief Persiste un evento de auditoría mediante el procedimiento almacenado.
     * @param {Object} eventData Datos del evento de auditoría.
     * @param {number} eventData.user_id Usuario autenticado que realizó la acción.
     * @param {string} eventData.action Código estable de la acción.
     * @param {string} eventData.target Identificador del recurso afectado.
     * @param {string|null} eventData.ip_address IP disponible en la petición.
     * @param {Object} executor Conexión transaccional o pool utilizado para ejecutar el SP.
     * @returns {Promise<void>} Se resuelve cuando la inserción queda ejecutada.
     */
    async create(eventData, executor = db)
    {
        const { user_id, action, target, ip_address } = eventData;

        await executor.execute(
            'CALL sp_create_audit_log(?, ?, ?, ?)',
            [user_id, action, target, ip_address]
        );
    }
}

module.exports = new AuditRepository();
