export const SERVER_CONFIG = {
    port: Number(process.env.PORT) || 3000,
    defaultChannelName: process.env.DEFAULT_CHANNEL || 'general',
} as const;