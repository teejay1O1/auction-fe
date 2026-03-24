// ─── User ───
export interface User {
    _id: string;
    name: string;
    email: string;
    avatar?: string;
}

export interface AuthResponse extends User {
    token: string;
}

// ─── Tournament & Player ───
export interface Player {
    playerId: string;
    name: string;
    seed: number;
    basePrice: number;
}

export interface Tournament {
    _id: string;
    name: string;
    sport: string;
    startDate?: string;
    endDate?: string;
    players: Player[];
    createdAt: string;
    updatedAt: string;
}

// ─── League ───
export interface Participant {
    userId: User | string;
    teamName: string;
    budget: number;
    roster: string[];
    isActive: boolean;
}

export interface League {
    _id: string;
    tournamentId: Tournament | string;
    auctionDateTime: string;
    createdBy: User | string;
    joinCode: string;
    status: 'pending' | 'active' | 'completed';
    participants: Participant[];
    createdAt: string;
    updatedAt: string;
}

// ─── Auction State (from Redis / Socket.IO) ───
export interface AuctionState {
    players: Player[];
    currentPlayerIndex: number;
    currentBid: number;
    currentBidderId: string | null;
    timerEndTime: number;
    unsoldPlayers: Player[];
}

export interface AuctionUpdatePayload extends AuctionState {
    userMaxBid: number;
}

// ─── Socket.IO Event Payloads ───
export interface NewPlayerPayload {
    player: Player;
    currentBid: number;
    currentBidder: string | null;
    timerEnd: number;
    userMaxBid: number;
}

export interface BidPlacedPayload {
    playerId: string;
    bidAmount: number;
    bidderId: string;
    newTimerEnd: number;
}

export interface PlayerSoldPayload {
    player: Player;
    winnerId: string;
    winningBid: number;
}

export interface PlayerUnsoldPayload {
    player: Player;
}

export interface AuctionStartedPayload {
    message: string;
    leagueId: string;
}

export interface ChatMessagePayload {
    userId: string;
    userName: string;
    message: string;
    timestamp: number;
}

// ─── Local Auction UI State ───
export interface AuctionUIState {
    currentPlayer: Player | null;
    currentBid: number;
    currentBidderId: string | null;
    timerEnd: number;
    userMaxBid: number;
    budget: number;
    roster: Player[];
    allPlayers: Player[];
    participants: ParticipantAuctionState[];
    status: 'idle' | 'active' | 'round1_ended' | 'ended';
    unsoldPlayers: Player[];
}

export interface ParticipantAuctionState {
    userId: string;
    userName: string;
    teamName: string;
    budget: number;
    roster: Player[];
}

// ─── API Error ───
export interface ApiError {
    message: string;
    stack?: string;
}
