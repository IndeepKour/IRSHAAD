type MongoUser = {
  _id: unknown;
  name: string;
  username: string;
  email?: string;
  bio?: string;
  avatar?: string | null;
  moodPreference?: string;
  role?: string;
  createdAt?: Date;
};

// Returns a user object that is safe to send to the client
export function toPublicUser(user: MongoUser) {
  return {
    id: String(user._id),
    name: user.name,
    username: user.username,
    email: user.email,
    bio: user.bio ?? "",
    avatar: user.avatar ?? null,
    moodPreference: user.moodPreference ?? "neutral",
    role: user.role ?? "user",
    createdAt: user.createdAt,
  };
}