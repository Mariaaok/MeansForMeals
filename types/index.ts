export type UserType = "company" | "organization" | "volunteer";

export type OfferStatus =
  | "available"
  | "captured"
  | "in_transit"
  | "delivered"
  | "completed";

export type TaskStatus = "available" | "assigned" | "in_progress" | "completed";

export type FoodType =
  | "prepared-meals"
  | "fresh-produce"
  | "packaged-goods"
  | "bakery"
  | "dairy"
  | "frozen"
  | "other";

export interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  userType: UserType;
  organizationName: string;
  phone: string;
  address: string;
  isVerified: boolean;
  createdAt: string;
}

export interface Offer {
  id: string;
  companyId: string;
  companyName: string;
  title: string;
  description: string;
  foodType: FoodType;
  quantity: number;
  unit: string;
  isIndividualPortions: boolean;
  pickupAddress: string;
  pickupTime: string;
  specialInstructions: string;
  imageUri: string | null;
  status: OfferStatus;
  capturedBy: string | null;
  capturedByName: string | null;
  createdAt: string;
}

export interface Task {
  id: string;
  offerId: string;
  offerTitle: string;
  pickupAddress: string;
  deliveryAddress: string;
  pickupTime: string;
  estimatedDistance: string;
  foodType: FoodType;
  quantity: number;
  unit: string;
  companyId: string;
  companyName: string;
  organizationId: string;
  organizationName: string;
  assignedTo: string | null;
  assignedToName: string | null;
  status: TaskStatus;
  createdAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  receiverId: string;
  receiverName: string;
  content: string;
  timestamp: string;
  isRead: boolean;
}

export interface Conversation {
  id: string;
  participants: string[];
  participantNames: { [key: string]: string };
  participantTypes: { [key: string]: UserType };
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: { [key: string]: number };
  relatedOfferId?: string;
}
