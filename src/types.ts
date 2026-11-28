export type PostCategory =
  | '日々の気持ち'
  | '家庭環境の相談'
  | '離婚のこと'
  | '親の介護'
  | '仕事と役割の変化'
  | '中年の不安';
export type DadType = 'suit' | 'apron' | 'casual' | 'work' | 'childcare';
export type LovedCategory = 'mother' | 'father' | 'child' | 'lover' | 'friend';

export interface CommentItem {
  id: string;
  author: string;
  text: string;
  createdAt: number;
}

export interface Post {
  id: string;
  author: string;
  anonymous: boolean;
  mine: boolean;
  dadType: DadType;
  category: PostCategory;
  text: string;
  aiReply: string;
  isPublic: boolean;
  comments: CommentItem[];
  wakaru: number;
  wakaruByMe: boolean;
  reactions: Record<string, number>;
  myReactions: string[];
  supports: number;
  supportedByMe: boolean;
  createdAt: number;
}

export interface ConditionEntry {
  date: string; // YYYY-MM-DD
  value: number; // 0-100
}

export interface LovedProfile {
  prefecture: string;
  callName: string; // 下の名前（呼んでほしい名前）
  /** その人がよく言っていた言葉・口ぐせ（1行に1つ）。返信の言い回しに織り込む。 */
  phrases: string;
}

export interface LovedMessage {
  id: string;
  text: string;
  createdAt: number;
}

export interface AppState {
  nickname: string | null;
  /** The user's own dad type; used for new posts and the Supabase profile. */
  dadType: DadType;
  posts: Post[];
  conditions: ConditionEntry[];
  lovedProfiles: Record<LovedCategory, LovedProfile>;
  lovedMessages: Record<LovedCategory, LovedMessage[]>;
  lovedFeelings: Record<LovedCategory, string>;
}
