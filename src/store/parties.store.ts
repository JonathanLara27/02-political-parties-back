import { createDefaultParties } from "../data/default-parties.data";
import type { PoliticalParty } from "../types";
import { generateUuid } from "../utils/generate-uuid";

interface PartiesState {
    parties: PoliticalParty[];
}

export class PartiesStore {

    private state: PartiesState = {
        parties: createDefaultParties(),
    }

    getAll() {
        return this.state.parties;
    }

    findById(id: string) {
        return this.state.parties.find(party => party.id === id);
    }

    add(party: PoliticalParty) {
        this.state.parties.push(party);
    }

    remove(id: string): boolean {
        const initialLength = this.state.parties.length;
        this.state.parties = this.state.parties.filter(party => party.id !== id);
        return this.state.parties.length < initialLength;
    }

    reset() {
        this.state.parties = createDefaultParties();
    }

}