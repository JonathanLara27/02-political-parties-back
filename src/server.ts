import { SERVER_CONFIG } from "./config/server-config";
import indexHtml from "./../public/index.html";
import { generateUuid } from "./utils/generate-uuid";
import type { WebSocketData } from "./types";
import { handleMessage } from "./handlers/message.handler";

export const createServer = () => {
    const server = Bun.serve<WebSocketData>({
        port: SERVER_CONFIG.port,
        routes: {
            '/' : indexHtml,
        },
        fetch(req, server) {
            // upgrade the request to a WebSocket
    
            const clientId = generateUuid();
            console.log(`Client ${clientId} is connecting...`);
    
            const upgraded = server.upgrade(req, {
                data: {
                    clientId,
                } as WebSocketData
            });
    
            if(upgraded) {
                return undefined; // do not return a Response
            }
            return new Response("Upgrade failed", { status: 500 });
        },
        websocket: {
            message(ws, message: string) { 
                console.log(`Received message from client ${ws.data.clientId}: ${message}`);
                const response = handleMessage(message); // process the message and get a response
                if(response.type === 'ERROR') {
                    ws.send(JSON.stringify(response)); // send error response back to client
                    return;
                }

                if(response.type === 'PARTIES_LIST') {
                    ws.send(JSON.stringify(response)); // send the parties list back to the client
                    return;
                }

                ws.send(JSON.stringify(response)); // send the response back to the client
                ws.publish(SERVER_CONFIG.defaultChannelName, JSON.stringify(response));
                //TODO lógica para enviar la respuesta a los clientes suscritos al canal

            }, // a message is received
            open(ws) { 
                console.log(`Client ${ws.data.clientId} connected successfully!`);
                ws.subscribe( SERVER_CONFIG.defaultChannelName );
                const partyListMessage = handleMessage(JSON.stringify({ type: 'GET_PARTIES'}));
                ws.send(JSON.stringify(partyListMessage));
            }, // a socket is opened
            close(ws, code, message) { 
                console.log(`Client ${ws.data.clientId} disconnected. Code: ${code}, Message: ${message}`);
                ws.unsubscribe( SERVER_CONFIG.defaultChannelName );
            }, // a socket is closed
            drain(ws) { 
                console.log(`Socket for client ${ws.data.clientId} is ready to receive more data.`);
            }, // the socket is ready to receive more data
        },
    });
    return server;
}