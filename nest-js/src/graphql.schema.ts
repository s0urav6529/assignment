export const typeDefs = `
type Workspace { id: ID!, name: String!, createdAt: String! }
type Bot { id: ID!, workspaceId: ID!, name: String!, modelProvider: String!, modelName: String!, temperature: Float! }
type Document { id: ID!, botId: ID!, filename: String!, status: String!, chunkCount: Int! }
type ChatSession { id: ID!, botId: ID!, userId: String, createdAt: String!, lastActiveAt: String! }
type Message { id: ID!, sessionId: ID!, role: String!, content: String!, tokensUsed: Int!, createdAt: String! }

input CreateWorkspaceInput { name: String! }
input CreateBotInput { workspaceId: ID!, name: String!, modelProvider: String!, modelName: String!, temperature: Float }

type Query {
  workspaces: [Workspace!]!
  bots(workspaceId: ID!): [Bot!]!
}

type Mutation {
  createWorkspace(input: CreateWorkspaceInput!): Workspace!
  createBot(input: CreateBotInput!): Bot!
  startSession(botId: ID!, userId: String): ChatSession!
  sendMessage(sessionId: ID!, content: String!): Message!
}
`;
