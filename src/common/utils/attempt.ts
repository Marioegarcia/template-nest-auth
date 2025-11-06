


export async function attempt<T>(fn: () => Promise<T>): Promise<{ data: T | null; error: any }> {
    try {
        return {
            data: await fn(),
            error: null
        };
    } catch (error) {
        return {
            data: null,
            error
        };
    }
}