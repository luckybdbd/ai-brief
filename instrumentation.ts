export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { getFeedSnapshot } = await import("./lib/snapshot");
    await getFeedSnapshot();
  }
}
