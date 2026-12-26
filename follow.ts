/** Subscribe the running effect to signals it does not otherwise use.
 *
 * An effect re-runs for what it reads, and some only need to know that a value
 * changed: `follow(pathname)` inside the effect is that read, made at the call
 * site. The function itself has nothing to do with what it is given. */
export const follow: (...signals: unknown[]) => void = () => {
	// The read happened when the caller evaluated its arguments.
};
