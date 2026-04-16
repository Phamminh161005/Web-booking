import { Queue } from 'bullmq';
export declare class MailService {
    private readonly mailQueue;
    private readonly logger;
    constructor(mailQueue: Queue);
    private readonly jobOptions;
    sendBookingSuccess(email: string, fullName: string, tourName: string, bookingId: number): Promise<void>;
    sendActivationOtp(email: string, fullName: string, otp: string): Promise<void>;
    sendPasswordChanged(email: string, fullName: string): Promise<void>;
    sendResetPassword(email: string, fullName: string, resetToken: string): Promise<void>;
    sendPaymentSuccess(email: string, fullName: string, tourName: string, totalPrice: number): Promise<void>;
    sendDepartureReminder(email: string, fullName: string, tourName: string, startDate: Date): Promise<void>;
    notifyAgentsNewTourRequest(agencyEmails: string[], payload: {
        requestId: number;
        destination: string;
        people: number;
        budget: number;
        startDate: Date;
        endDate: Date;
        note?: string | null;
        customerName?: string | null;
        customerEmail?: string | null;
    }): Promise<void>;
    sendTourRequestApprovedToUser(email: string, payload: {
        requestId: number;
        destination: string;
        people: number;
        budget: number;
        startDate: Date;
        endDate: Date;
        note?: string | null;
        agentName?: string | null;
    }): Promise<void>;
    notifyUserQuoteSubmitted(email: string, payload: {
        requestId: number;
        agencyName: string;
        price: number;
        itinerary?: string | null;
        destination: string;
        startDate: Date;
        endDate: Date;
    }): Promise<void>;
    notifyUserQuoteRejected(email: string, payload: {
        requestId: number;
        agencyName: string;
        destination: string;
        reason?: string | null;
    }): Promise<void>;
}
