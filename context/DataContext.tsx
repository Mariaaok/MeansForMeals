import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Offer, Task, Conversation, Message, OfferStatus, TaskStatus, FoodType } from "@/types";
import { useAuth } from "./AuthContext";

interface DataContextType {
  offers: Offer[];
  tasks: Task[];
  conversations: Conversation[];
  messages: Message[];
  isLoading: boolean;
  createOffer: (offerData: CreateOfferData) => Promise<Offer>;
  updateOffer: (offerId: string, updates: Partial<Offer>) => Promise<void>;
  captureOffer: (offerId: string, deliveryAddress: string) => Promise<void>;
  createTask: (offer: Offer, deliveryAddress: string) => Promise<Task>;
  updateTaskStatus: (taskId: string, status: TaskStatus) => Promise<void>;
  assignTask: (taskId: string) => Promise<void>;
  sendMessage: (conversationId: string, receiverId: string, content: string) => Promise<void>;
  getOrCreateConversation: (otherUserId: string, otherUserName: string, otherUserType: string, offerId?: string) => Promise<Conversation>;
  markMessagesAsRead: (conversationId: string) => Promise<void>;
  getConversationMessages: (conversationId: string) => Message[];
  getUserOffers: () => Offer[];
  getUserTasks: () => Task[];
  getAvailableOffers: () => Offer[];
  getAvailableTasks: () => Task[];
  refreshData: () => Promise<void>;
}

interface CreateOfferData {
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
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const OFFERS_KEY = "@meansformeals_offers";
const TASKS_KEY = "@meansformeals_tasks";
const CONVERSATIONS_KEY = "@meansformeals_conversations";
const MESSAGES_KEY = "@meansformeals_messages";

export function DataProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [offers, setOffers] = useState<Offer[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      const [offersData, tasksData, convData, msgData] = await Promise.all([
        AsyncStorage.getItem(OFFERS_KEY),
        AsyncStorage.getItem(TASKS_KEY),
        AsyncStorage.getItem(CONVERSATIONS_KEY),
        AsyncStorage.getItem(MESSAGES_KEY),
      ]);

      setOffers(offersData ? JSON.parse(offersData) : []);
      setTasks(tasksData ? JSON.parse(tasksData) : []);
      setConversations(convData ? JSON.parse(convData) : []);
      setMessages(msgData ? JSON.parse(msgData) : []);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveOffers = async (newOffers: Offer[]) => {
    await AsyncStorage.setItem(OFFERS_KEY, JSON.stringify(newOffers));
    setOffers(newOffers);
  };

  const saveTasks = async (newTasks: Task[]) => {
    await AsyncStorage.setItem(TASKS_KEY, JSON.stringify(newTasks));
    setTasks(newTasks);
  };

  const saveConversations = async (newConversations: Conversation[]) => {
    await AsyncStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(newConversations));
    setConversations(newConversations);
  };

  const saveMessages = async (newMessages: Message[]) => {
    await AsyncStorage.setItem(MESSAGES_KEY, JSON.stringify(newMessages));
    setMessages(newMessages);
  };

  const createOffer = async (offerData: CreateOfferData): Promise<Offer> => {
    if (!user) throw new Error("User not authenticated");

    const newOffer: Offer = {
      id: Date.now().toString(),
      companyId: user.id,
      companyName: user.organizationName || user.name,
      ...offerData,
      status: "available",
      capturedBy: null,
      capturedByName: null,
      createdAt: new Date().toISOString(),
    };

    const updatedOffers = [newOffer, ...offers];
    await saveOffers(updatedOffers);
    return newOffer;
  };

  const updateOffer = async (offerId: string, updates: Partial<Offer>) => {
    const updatedOffers = offers.map((o) =>
      o.id === offerId ? { ...o, ...updates } : o
    );
    await saveOffers(updatedOffers);
  };

  const captureOffer = async (offerId: string, deliveryAddress: string) => {
    if (!user) throw new Error("User not authenticated");

    const offer = offers.find((o) => o.id === offerId);
    if (!offer) throw new Error("Offer not found");

    await updateOffer(offerId, {
      status: "captured",
      capturedBy: user.id,
      capturedByName: user.organizationName || user.name,
    });

    await createTask(offer, deliveryAddress);
  };

  const createTask = async (offer: Offer, deliveryAddress: string): Promise<Task> => {
    if (!user) throw new Error("User not authenticated");

    const newTask: Task = {
      id: Date.now().toString(),
      offerId: offer.id,
      offerTitle: offer.title,
      pickupAddress: offer.pickupAddress,
      deliveryAddress: deliveryAddress,
      pickupTime: offer.pickupTime,
      estimatedDistance: "2.5 km",
      foodType: offer.foodType,
      quantity: offer.quantity,
      unit: offer.unit,
      companyId: offer.companyId,
      companyName: offer.companyName,
      organizationId: user.id,
      organizationName: user.organizationName || user.name,
      assignedTo: null,
      assignedToName: null,
      status: "available",
      createdAt: new Date().toISOString(),
    };

    const updatedTasks = [newTask, ...tasks];
    await saveTasks(updatedTasks);
    return newTask;
  };

  const updateTaskStatus = async (taskId: string, status: TaskStatus) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    const updatedTasks = tasks.map((t) =>
      t.id === taskId ? { ...t, status } : t
    );
    await saveTasks(updatedTasks);

    if (status === "completed") {
      await updateOffer(task.offerId, { status: "completed" });
    } else if (status === "in_progress") {
      await updateOffer(task.offerId, { status: "in_transit" });
    }
  };

  const assignTask = async (taskId: string) => {
    if (!user) throw new Error("User not authenticated");

    const updatedTasks = tasks.map((t) =>
      t.id === taskId
        ? {
            ...t,
            assignedTo: user.id,
            assignedToName: user.name,
            status: "assigned" as TaskStatus,
          }
        : t
    );
    await saveTasks(updatedTasks);
  };

  const getOrCreateConversation = async (
    otherUserId: string,
    otherUserName: string,
    otherUserType: string,
    offerId?: string
  ): Promise<Conversation> => {
    if (!user) throw new Error("User not authenticated");

    const existing = conversations.find(
      (c) =>
        c.participants.includes(user.id) &&
        c.participants.includes(otherUserId) &&
        (!offerId || c.relatedOfferId === offerId)
    );

    if (existing) return existing;

    const newConversation: Conversation = {
      id: Date.now().toString(),
      participants: [user.id, otherUserId],
      participantNames: {
        [user.id]: user.name,
        [otherUserId]: otherUserName,
      },
      participantTypes: {
        [user.id]: user.userType,
        [otherUserId]: otherUserType as any,
      },
      lastMessage: "",
      lastMessageTime: new Date().toISOString(),
      unreadCount: { [user.id]: 0, [otherUserId]: 0 },
      relatedOfferId: offerId,
    };

    const updatedConversations = [newConversation, ...conversations];
    await saveConversations(updatedConversations);
    return newConversation;
  };

  const sendMessage = async (conversationId: string, receiverId: string, content: string) => {
    if (!user) throw new Error("User not authenticated");

    const conversation = conversations.find((c) => c.id === conversationId);
    if (!conversation) throw new Error("Conversation not found");

    const newMessage: Message = {
      id: Date.now().toString(),
      conversationId,
      senderId: user.id,
      senderName: user.name,
      receiverId,
      receiverName: conversation.participantNames[receiverId],
      content,
      timestamp: new Date().toISOString(),
      isRead: false,
    };

    const updatedMessages = [...messages, newMessage];
    await saveMessages(updatedMessages);

    const updatedConversations = conversations.map((c) =>
      c.id === conversationId
        ? {
            ...c,
            lastMessage: content,
            lastMessageTime: newMessage.timestamp,
            unreadCount: {
              ...c.unreadCount,
              [receiverId]: (c.unreadCount[receiverId] || 0) + 1,
            },
          }
        : c
    );
    await saveConversations(updatedConversations);
  };

  const markMessagesAsRead = async (conversationId: string) => {
    if (!user) return;

    const updatedMessages = messages.map((m) =>
      m.conversationId === conversationId && m.receiverId === user.id
        ? { ...m, isRead: true }
        : m
    );
    await saveMessages(updatedMessages);

    const updatedConversations = conversations.map((c) =>
      c.id === conversationId
        ? { ...c, unreadCount: { ...c.unreadCount, [user.id]: 0 } }
        : c
    );
    await saveConversations(updatedConversations);
  };

  const getConversationMessages = (conversationId: string): Message[] => {
    return messages.filter((m) => m.conversationId === conversationId);
  };

  const getUserOffers = (): Offer[] => {
    if (!user) return [];
    if (user.userType === "company") {
      return offers.filter((o) => o.companyId === user.id);
    }
    return offers.filter((o) => o.capturedBy === user.id);
  };

  const getUserTasks = (): Task[] => {
    if (!user) return [];
    if (user.userType === "volunteer") {
      return tasks.filter((t) => t.assignedTo === user.id);
    }
    if (user.userType === "organization") {
      return tasks.filter((t) => t.organizationId === user.id);
    }
    return tasks.filter((t) => t.companyId === user.id);
  };

  const getAvailableOffers = (): Offer[] => {
    return offers.filter((o) => o.status === "available");
  };

  const getAvailableTasks = (): Task[] => {
    return tasks.filter((t) => t.status === "available");
  };

  const refreshData = async () => {
    setIsLoading(true);
    await loadAllData();
  };

  return (
    <DataContext.Provider
      value={{
        offers,
        tasks,
        conversations,
        messages,
        isLoading,
        createOffer,
        updateOffer,
        captureOffer,
        createTask,
        updateTaskStatus,
        assignTask,
        sendMessage,
        getOrCreateConversation,
        markMessagesAsRead,
        getConversationMessages,
        getUserOffers,
        getUserTasks,
        getAvailableOffers,
        getAvailableTasks,
        refreshData,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error("useData must be used within a DataProvider");
  }
  return context;
}
