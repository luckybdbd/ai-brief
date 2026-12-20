export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { getFeedSnapshot, startRefreshLoop } = await import("./lib/snapshot");
    startRefreshLoop();
    await getFeedSnapshot();
  }
}
