import type { MessagePayload } from "../schemas/websocket-message.schema";

export interface PoliticalParty {
    id: string;
    name: string;
    color: string;
    borderColor: string;
    votes: number;
}

export type MessageType = 
'GET_PARTIES' |
'ADD_PARTY' |
'UPDATE_PARTY' |
'DELETE_PARTY' |
'INCREMENT_VOTES' |
'DECREMENT_VOTES';

export type HandlerFn<T = MessagePayload, R = any> = (payload: T) => WebSocketResponse<R>;

export interface WwebSocketMessage {
    type: MessageType;
    payload: unknown;
    //TODO crear messagePayload
}

export interface WebSocketData {
    clientId: string;
}

export type ResponseType = 'PARTIES_LIST' |
'PARTY_ADDED' | 'PARTY_UPDATED' | 'PARTY_DELETED' | 'VOTES_UPDATED' | 'ERROR';

export interface WebSocketResponse<T> {
    type: ResponseType;
    payload: T;
}