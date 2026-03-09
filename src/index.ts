import { z } from "zod"
import type { Message } from "@mtcute/node"

export interface SchemaField {
    name: string
    label: string
    type: "string" | "number" | "boolean" | "select" | "textarea" | "password"
    placeholder?: string
    description?: string
    options?: { label: string; value: any }[]
    defaultValue?: any
}

export interface PluginManifest {
    id: string
    name: string
    description: string
    version: string
    dependencies: string[]
    author: { name: string; email: string }
    license: string
    homepage: string
    issues: string
    configSchema?: SchemaField[]
    configValidator?: z.ZodSchema<any>
    isNative?: boolean
}

export class IgnoreMessageError extends Error {
    constructor() {
        super("Message ignored by plugin")
        this.name = "IgnoreMessageError"
    }
}

export interface PluginContext {
    automationId: string
    sourceChatId: string
    targetChatId: string
    config: Record<string, any>
    sharedState: Record<string, any>
    logger: {
        info: (message: string, details?: any) => void
        error: (message: string, details?: any) => void
        warn: (message: string, details?: any) => void
    }
    ignore: () => never
}

export abstract class RelaygramPlugin {
    abstract readonly manifest: PluginManifest

    getDependencies(): string[] {
        return this.manifest.dependencies || []
    }

    get id(): string {
        return this.manifest.id
    }

    async onInit(_context: PluginContext): Promise<void> { }

    async processMessage(message: Message, _context: PluginContext): Promise<Message | null> {
        return message
    }

    protected skip(): null {
        return null
    }

    async onDestroy(): Promise<void> { }
}

export interface ExternalPlugin {
    manifest: PluginManifest
    Plugin: new () => RelaygramPlugin
}
