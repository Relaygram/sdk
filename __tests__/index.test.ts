import { describe, expect, it } from "vitest"
import { RelaygramPlugin, IgnoreMessageError } from "../src/index"
import { z } from "zod"

describe("Relaygram SDK", () => {
    it("should export IgnoreMessageError", () => {
        const error = new IgnoreMessageError()
        expect(error.message).toBe("Message ignored by plugin")
        expect(error.name).toBe("IgnoreMessageError")
    })

    it("should allow extending RelaygramPlugin", async () => {
        class MyPlugin extends RelaygramPlugin {
            readonly manifest = {
                id: "my-plugin",
                name: "My Plugin",
                description: "Description",
                version: "1.0.0",
                author: { name: "Author", email: "author@example.com" },
                dependencies: ["dep1"],
                license: "MIT",
                homepage: "https://example.com",
                issues: "https://example.com/issues",
                configValidator: z.object({
                    foo: z.string()
                })
            }

            async processMessage(message: any, _context: any) {
                return message
            }
        }

        const plugin = new MyPlugin()
        expect(plugin.id).toBe("my-plugin")
        expect(plugin.getDependencies()).toEqual(["dep1"])

        const message = { text: "hello" }
        const result = await plugin.processMessage(message, {} as any)
        expect(result).toBe(message)
    })

    it("should have default implementations for lifecycle methods", async () => {
        class MinimalPlugin extends RelaygramPlugin {
            readonly manifest = {
                id: "min",
                name: "Min",
                description: "D",
                version: "1.0.0",
                author: { name: "A", email: "a@e.com" },
                dependencies: [],
                license: "MIT",
                homepage: "h",
                issues: "i"
            }
        }

        const plugin = new MinimalPlugin()
        await expect(plugin.onInit({} as any)).resolves.toBeUndefined()
        await expect(plugin.onDestroy()).resolves.toBeUndefined()
        const msg = { id: 1 }
        // @ts-ignore
        const result = await plugin.processMessage(msg, {} as any)
        expect(result).toBe(msg)
    })
})
