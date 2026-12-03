import { toast } from 'sonner';

/** Run an action and surface success or a meaningful error message. */
export async function withToast<T>(action: () => T | Promise<T>, success: string | ((r: T) => string), opts: { description?: string } = {}): Promise<T | undefined> {
  try {
    const result = await action();
    toast.success(typeof success === 'function' ? success(result) : success, { description: opts.description });
    return result;
  } catch (e) {
    toast.error(e instanceof Error ? e.message : 'Something went wrong.');
    return undefined;
  }
}

export { toast };
