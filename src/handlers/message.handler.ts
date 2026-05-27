import { WebSocketMessageSchema, type MessageParsed, type MessagePayload } from "../schemas/websocket-message.schema";
import { partyService } from "../services/party.service";
import type { HandlerFn, MessageType, PoliticalParty, ResponseType, WebSocketResponse, WwebSocketMessage } from "../types";

const createResponse = <T>(type: ResponseType, payload: T): WebSocketResponse<T> => ({
    type,
    payload
});

const errorResponse = (message: string): WebSocketResponse<{ error: string }> => 
    createResponse('ERROR', { error: message });


const handleGetParties: HandlerFn = () => {
    return createResponse('PARTIES_LIST', partyService.getAll());
};

const handleAddParty: HandlerFn = (payload : MessageParsed['payload']) => {
    const newParty = partyService.add(payload as Required<MessagePayload>);
    return createResponse('PARTY_ADDED', newParty);
};

const handleUpdateParty: HandlerFn = (payload) => {
    if (!payload.id) return errorResponse('Missing ID for update');
    
    const updatedParty = partyService.update(payload.id, payload);
    return updatedParty 
        ? createResponse('PARTY_UPDATED', updatedParty)
        : errorResponse(`Party ${payload.id} not found`);
};

const handleDeleteParty: HandlerFn = (payload) => {
    if (!payload.id) return errorResponse('Missing ID for deletion');

    const removed = partyService.remove(payload.id);
    return removed 
        ? createResponse('PARTY_DELETED', { id: payload.id })
        : errorResponse(`Party ${payload.id} not found`);
};

const handleVoteChange = (id: string | undefined, action: 'inc' | 'dec') => {
    if (!id) return errorResponse('Missing ID for vote change');

    const updated = action === 'inc' 
        ? partyService.incrementVotes(id) 
        : partyService.decrementVotes(id);

    return updated 
        ? createResponse('VOTES_UPDATED', updated)
        : errorResponse(`Party ${id} not found`);
};

const handleIncrementVotes: HandlerFn = (payload) => handleVoteChange(payload.id, 'inc');
const handleDecrementVotes: HandlerFn = (payload) => handleVoteChange(payload.id, 'dec');


export const MapHandlers = new Map<MessageType, HandlerFn>([
    ['GET_PARTIES', handleGetParties],
    ['ADD_PARTY', handleAddParty],
    ['UPDATE_PARTY', handleUpdateParty],
    ['DELETE_PARTY', handleDeleteParty],
    ['INCREMENT_VOTES', handleIncrementVotes],
    ['DECREMENT_VOTES', handleDecrementVotes],
]);

export const handleMessage = (message: string) => {
    try {
        const jsonData = JSON.parse(message);
        const parsedResult = WebSocketMessageSchema.safeParse(jsonData);

        if (!parsedResult.success) {
            return errorResponse('Invalid message format: ' + parsedResult.error.message);
        }

        const { type, payload } = parsedResult.data;
        const handler = MapHandlers.get(type);

        if (!handler) {
            return errorResponse(`Unknown message type: ${type}`);
        }

        return handler(payload ?? {});

    } catch (error) {
        return errorResponse('Invalid JSON format or execution error');
    }
}