const AWS = require("aws-sdk");
const dynamodb = new AWS.DynamoDB.DocumentClient();
const TABLE = process.env.INVENTORY_TABLE || "Inventario";

exports.handler = async (event) => {
  try {
    const qs = event.queryStringParameters || {};
    const tenantId = qs.tenant_id;

    const paramsPath = event.pathParameters || {};
    const producto_id = paramsPath.producto_id;
    const lote_id = paramsPath.lote_id;

    if (!tenantId || !producto_id || !lote_id) {
      return {
        statusCode: 400,
        body: JSON.stringify({
          message: "Faltan tenant_id, producto_id o lote_id"
        })
      };
    }

    const params = {
      TableName: TABLE,
      KeyConditionExpression:
        "tenant_id = :tenant AND producto_id = :prod",
      ExpressionAttributeValues: {
        ":tenant": tenantId,
        ":prod": producto_id
      }
    };

    const result = await dynamodb.query(params).promise();

    const item = (result.Items || []).find((it) => it.lote_id === lote_id);

    if (!item) {
      return {
        statusCode: 404,
        body: JSON.stringify({ message: "Registro no encontrado" })
      };
    }

    return {
      statusCode: 200,
      body: JSON.stringify(item)
    };
  } catch (err) {
    console.error("Error getInventoryById:", err);
    return {
      statusCode: 500,
      body: JSON.stringify({ message: "Error interno" })
    };
  }
};
