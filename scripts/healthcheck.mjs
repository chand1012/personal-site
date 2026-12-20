export async function healthy() {
  try {
    const response = await fetch(
      `http://127.0.0.1:${process.env.PORT || 3000}/api/health`,
      { signal: AbortSignal.timeout(4000), redirect: "error" },
    );
    return response.status === 204;
  } catch {
    return false;
  }
}

if (import.meta.main && !(await healthy())) process.exitCode = 1;
