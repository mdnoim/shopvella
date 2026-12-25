import policiesJson from "@/data/policies.json";
import faqJson from "@/data/faq.json";
import productsJson from "@/data/products.json";
import storeJson from "@/data/store.json";
import type { BotSettings, KnowledgeEntry, Product } from "./types";

export const store = storeJson;
export const defaultBot = storeJson.bot as BotSettings;
export const products = productsJson as Product[];
export const defaultKnowledge = [...policiesJson, ...faqJson] as KnowledgeEntry[];

export const findProduct = (sku: string) => products.find((p) => p.sku === sku);
