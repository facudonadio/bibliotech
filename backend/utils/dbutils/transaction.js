/**
 * @file transaction.js
 * @brief Utilidad para ejecutar varias operaciones de base de datos como una unidad atómica.
 * @project Bibliotech
 * @author Bautista Romanazzi
 * @license http://www.gnu.org/licenses/gpl.txt GNU GPL 3.0
 * @date Noviembre 2026
 */

const db = require('../../config/db');

/**
 * @brief Ejecuta una operación dentro de una transacción y la confirma o revierte por completo.
 * @param {Function} operation Función asíncrona que recibe la conexión transaccional.
 * @returns {Promise<*>} Resultado devuelto por la operación.
 * @throws {Error} Propaga el error original luego de intentar revertir la transacción.
 * @details Una transacción solo es válida si todas sus sentencias usan la misma conexión.
 *          El pool entrega una conexión distinta en cada consulta, por eso se reserva una
 *          dedicada y se la pasa a la operación, que debe usarla en cada repositorio.
 */
async function withTransaction(operation)
{
    const connection = await db.getConnection();

    try
    {
        await connection.beginTransaction();
        const result = await operation(connection);
        await connection.commit();
        return result;
    }
    catch (error)
    {
        try
        {
            await connection.rollback();
        }
        catch (rollbackError)
        {
            error.rollbackError = rollbackError;
        }

        throw error;
    }
    finally
    {
        connection.release();
    }
}

module.exports = { withTransaction };
