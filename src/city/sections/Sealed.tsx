import { Cipher as BaseCipher, Redacted as BaseRedacted, SealStamp as BaseSealStamp } from "../../shared/components/Sealed";

/** The city's sealed pieces: the shared components with the "cy" design prefix. */
export const Cipher = (props: { length?: number; className?: string }) => <BaseCipher p="cy" {...props} />;
export const Redacted = (props: { widths: number[] }) => <BaseRedacted p="cy" {...props} />;
export const SealStamp = () => <BaseSealStamp p="cy" />;
