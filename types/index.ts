// ─── User ────────────────────────────────────────────────────────────────────
export interface User {
  id: string
  username: string
  email: string
  firstName: string
  lastName: string
  avatar?: string
  coverImage?: string
  bio?: string
  skills: string[]
  websiteUrl?: string
  githubUrl?: string
  socialLinks: SocialLinks
  followersCount: number
  followingCount: number
  postsCount: number
  isVerified: boolean
  createdAt: Date
  updatedAt: Date
}

export interface SocialLinks {
  twitter?: string
  linkedin?: string
  instagram?: string
}

// ─── Auth ─────────────────────────────────────────────────────────────────────
export interface AuthTokens {
  accessToken: string
  refreshToken: string
}

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload {
  firstName: string
  lastName: string
  email: string
  password: string
  username: string
}

// ─── Post ─────────────────────────────────────────────────────────────────────
export interface Post {
  id: string
  authorId: string
  author: User
  content: string
  images?: string[]
  tags: string[]
  likesCount: number
  commentsCount: number
  sharesCount: number
  isLiked: boolean
  isSaved: boolean
  createdAt: Date
  updatedAt: Date
}

// ─── Comment ──────────────────────────────────────────────────────────────────
export interface Comment {
  id: string
  postId: string
  authorId: string
  author: User
  content: string
  parentId?: string
  replies?: Comment[]
  likesCount: number
  createdAt: Date
}

// ─── API Response ─────────────────────────────────────────────────────────────
export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  message?: string
  errors?: Record<string, string[]>
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
  hasMore: boolean
}
