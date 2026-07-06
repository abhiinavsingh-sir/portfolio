import { users, type User, type InsertUser, summaries, type Summary, type InsertSummary } from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";
import connectPg from "connect-pg-simple";
import session from "express-session";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateDailySummaryCount(userId: number, count: number, date: Date): Promise<void>;
  createSummary(summary: InsertSummary): Promise<Summary>;
  getSummaryById(id: number): Promise<Summary | undefined>;
  getSummariesByUserId(userId: number, limit?: number): Promise<Summary[]>;
  getUserDailySummaryCount(userId: number): Promise<number>;
  sessionStore: session.SessionStore;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.SessionStore;

  constructor() {
    const PostgresSessionStore = connectPg(session);
    this.sessionStore = new PostgresSessionStore({
      conObject: {
        connectionString: process.env.DATABASE_URL,
      },
      createTableIfMissing: true,
    });
  }

  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async updateDailySummaryCount(userId: number, count: number, date: Date): Promise<void> {
    await db.update(users)
      .set({
        dailySummaryCount: count,
        lastSummaryDate: date
      })
      .where(eq(users.id, userId));
  }

  async createSummary(insertSummary: InsertSummary): Promise<Summary> {
    const [summary] = await db
      .insert(summaries)
      .values(insertSummary)
      .returning();
    return summary;
  }

  async getSummaryById(id: number): Promise<Summary | undefined> {
    const [summary] = await db.select().from(summaries).where(eq(summaries.id, id));
    return summary;
  }

  async getSummariesByUserId(userId: number, limit?: number): Promise<Summary[]> {
    let query = db.select()
      .from(summaries)
      .where(eq(summaries.userId, userId))
      .orderBy(desc(summaries.createdAt));
    
    if (limit) {
      query = query.limit(limit);
    }
    
    return await query;
  }

  async getUserDailySummaryCount(userId: number): Promise<number> {
    const user = await this.getUser(userId);
    if (!user) return 0;
    
    const today = new Date();
    const lastSummaryDate = user.lastSummaryDate;
    
    // Reset count if it's a new day
    if (!lastSummaryDate || 
        lastSummaryDate.getDate() !== today.getDate() || 
        lastSummaryDate.getMonth() !== today.getMonth() || 
        lastSummaryDate.getFullYear() !== today.getFullYear()) {
      await this.updateDailySummaryCount(userId, 0, today);
      return 0;
    }
    
    return user.dailySummaryCount;
  }
}

export const storage = new DatabaseStorage();
