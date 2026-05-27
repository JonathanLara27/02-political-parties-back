import { PartiesStore } from "../store/parties.store";
import type { PoliticalParty } from "../types";
import { generateUuid } from "../utils/generate-uuid";

class PartyService {
    private readonly partyStore: PartiesStore;

    constructor() {
        this.partyStore = new PartiesStore();
    }

    getAll() {
        return this.partyStore.getAll();
    }

    findById(id: string) {
        return this.partyStore.findById(id);
    }

    add(party: Omit<PoliticalParty, 'id'>) {
        const newParty: PoliticalParty = {
            ...party,
            id: generateUuid(),
            votes: 0,
        };
        this.partyStore.add(newParty);
        return newParty;
    }

    update(id: string, updatedData: Partial<Omit<PoliticalParty, 'id'>>): PoliticalParty | null {
        const party = this.findById(id);
        if (!party) return null;
        Object.assign(party, updatedData);
        return party;
    }

    incrementVotes(id: string): PoliticalParty | null {
        const party = this.findById(id);
        if (!party) return null;
        party.votes++;
        return party;
    }

    decrementVotes(id: string): PoliticalParty | null {
        const party = this.findById(id);
        if (!party) return null;
        party.votes = Math.max(0, party.votes - 1);
        return party;
    }

    remove(id: string) {
        return this.partyStore.remove(id);
    }

    reset() {
        this.partyStore.reset();
    }
}

export const partyService = new PartyService();