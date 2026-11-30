import { nanoid } from "nanoid"

export const generateNanoId = (length: number): string =>{
    return nanoid(length);
}