import { spawn, type ChildProcess } from "node:child_process"
import { Plugin } from "@opencode/plugin"

const CAFFEINATE_FLAGS = ["-dims"]

const STARTED = "session.execution.started" as const
const ENDED = ["session.execution.succeeded", "session.execution.failed", "session.execution.interrupted"] as const

export default Plugin.define({
  id: "opencode.wakelock",
  async setup(ctx) {
    if (process.platform !== "darwin") {
      console.log("[wakelock] macOS only, plugin inactive")
      return
    }

    const busy = new Set<string>()
    let caffeinate: ChildProcess | undefined

    const hold = () => {
      if (caffeinate) return
      // -w ties the assertion to this server process, so it can never outlive a crash.
      const child = spawn("caffeinate", [...CAFFEINATE_FLAGS, "-w", String(process.pid)], { stdio: "ignore" })
      caffeinate = child
      child.on("error", (error) => {
        if (caffeinate === child) caffeinate = undefined
        console.error(`[wakelock] could not start caffeinate: ${error.message}`)
      })
      child.on("exit", () => {
        if (caffeinate === child) caffeinate = undefined
      })
      console.log("[wakelock] holding wake assertion")
    }

    const release = () => {
      const child = caffeinate
      if (!child) return
      caffeinate = undefined
      child.kill()
      console.log("[wakelock] released wake assertion")
    }

    const controller = new AbortController()
    void (async () => {
      try {
        for await (const event of ctx.event.subscribe({
          types: [STARTED, ...ENDED],
          signal: controller.signal,
        })) {
          if (event.type === STARTED) {
            busy.add(event.data.sessionID)
            hold()
          } else {
            busy.delete(event.data.sessionID)
            if (busy.size === 0) release()
          }
        }
      } catch (error) {
        if (controller.signal.aborted) return
        console.error(`[wakelock] event stream failed: ${error instanceof Error ? error.message : String(error)}`)
      }
    })()

    return () => {
      controller.abort()
      busy.clear()
      release()
    }
  },
})
