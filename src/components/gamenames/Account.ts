/*
Chinchón
Copyright (C) 2025 Adrián Romero
SPDX-License-Identifier: MIT
*/

import { createContext, useContext } from "solid-js";

export const players = [
    "Zampacartas",
    "Trulari",
    "Mofletón",
    "Giraldozo",
    "Pampurrio",
    "Bolichesco",
    "Flitante",
    "Ñandúmico",
    "Remezclo",
    "Tustis",
    "Farfullas",
    "Ziricote",
    "Chispún",
    "Glupito",
    "Vueltijo",
    "Murmulo",
    "Luloncio",
    "Pirulito",
    "Trompiz",
    "Soplavientos",
    "Barajunco",
    "Pipirucho",
    "Cartufo",
    "Zancajo",
    "Mirlitón",
    "Gofreino",
    "Tiquismiquis",
    "Bufoncio",
    "Relamido",
    "Chirimbolo",
    "Pizpireto",
    "Mascachapas",
    "Zurumbático",
    "Fuchicante",
    "Bolindrio",
    "Tastabás",
    "Milongas",
    "Gargojo",
    "Pamplinas",
    "Zarandajas",
    "Birlibirlo",
    "Trastolillo",
    "Gazuza",
    "Zaragüelles",
    "Pichulín",
    "Manguindas",
    "Zamacuco",
    "Filustro",
    "Trotacartas",
    "Masculla",
    "Rifirrafe",
    "Pendulito",
    "Gorgorito",
    "Zampabollos",
    "Fullerete",
    "Chitón",
    "Casquivano",
    "Zaragata",
    "Currusco",
    "Pampurrias",
    "Tiralevitas",
    "Gaznápiro",
    "Tiquis",
    "Zuzún",
    "Fandanguillo",
    "Tristrás",
    "Bolinche",
    "Pizca",
    "Zarandillo",
    "Mofletudo",
    "Pirindola",
    "Tanganazo",
    "Chanchullo",
    "Gulusmeo",
    "Tragaldabas",
    "Zascandil",
    "Pifostio",
];

export const avatars = [
    new URL("/images/avatares/avatar-001.png", import.meta.url).href,
    new URL("/images/avatares/avatar-002.png", import.meta.url).href,
    new URL("/images/avatares/avatar-003.png", import.meta.url).href,
    new URL("/images/avatares/avatar-004.png", import.meta.url).href,
    new URL("/images/avatares/avatar-005.png", import.meta.url).href,
    new URL("/images/avatares/avatar-006.png", import.meta.url).href,
    new URL("/images/avatares/avatar-007.png", import.meta.url).href,
    new URL("/images/avatares/avatar-008.png", import.meta.url).href,
    new URL("/images/avatares/avatar-009.png", import.meta.url).href,
    new URL("/images/avatares/avatar-010.png", import.meta.url).href,
    new URL("/images/avatares/avatar-011.png", import.meta.url).href,
    new URL("/images/avatares/avatar-012.png", import.meta.url).href,
    new URL("/images/avatares/avatar-013.png", import.meta.url).href,
    new URL("/images/avatares/avatar-014.png", import.meta.url).href,
    new URL("/images/avatares/avatar-015.png", import.meta.url).href,
    new URL("/images/avatares/avatar-016.png", import.meta.url).href,
    new URL("/images/avatares/avatar-017.png", import.meta.url).href,
    new URL("/images/avatares/avatar-018.png", import.meta.url).href,
    new URL("/images/avatares/avatar-019.png", import.meta.url).href,
    new URL("/images/avatares/avatar-020.png", import.meta.url).href,
    new URL("/images/avatares/avatar-021.png", import.meta.url).href,
    new URL("/images/avatares/avatar-022.png", import.meta.url).href,
    new URL("/images/avatares/avatar-023.png", import.meta.url).href,
    new URL("/images/avatares/avatar-024.png", import.meta.url).href,
    new URL("/images/avatares/avatar-025.png", import.meta.url).href,
    new URL("/images/avatares/avatar-026.png", import.meta.url).href,
    new URL("/images/avatares/avatar-027.png", import.meta.url).href,
    new URL("/images/avatares/avatar-028.png", import.meta.url).href,
    new URL("/images/avatares/avatar-029.png", import.meta.url).href,
    new URL("/images/avatares/avatar-030.png", import.meta.url).href,
    new URL("/images/avatares/avatar-031.png", import.meta.url).href,
    new URL("/images/avatares/avatar-032.png", import.meta.url).href,
    new URL("/images/avatares/avatar-033.png", import.meta.url).href,
    new URL("/images/avatares/avatar-034.png", import.meta.url).href,
    new URL("/images/avatares/avatar-035.png", import.meta.url).href,
    new URL("/images/avatares/avatar-036.png", import.meta.url).href,
    new URL("/images/avatares/avatar-037.png", import.meta.url).href,
    new URL("/images/avatares/avatar-038.png", import.meta.url).href,
    new URL("/images/avatares/avatar-039.png", import.meta.url).href,
    new URL("/images/avatares/avatar-040.png", import.meta.url).href,
    new URL("/images/avatares/avatar-041.png", import.meta.url).href,
    new URL("/images/avatares/avatar-042.png", import.meta.url).href,
    new URL("/images/avatares/avatar-043.png", import.meta.url).href,
    new URL("/images/avatares/avatar-044.png", import.meta.url).href,
    new URL("/images/avatares/avatar-045.png", import.meta.url).href,
    new URL("/images/avatares/avatar-046.png", import.meta.url).href,
];

export type Account = {
    name: string;
    avatar: number;
};

export type AccountContextType =
    | [() => Account, (account: Account) => void]
    | null;

export const AccountContext = createContext<AccountContextType>(null);

export const useAccountContext = () => {
    const account_context = useContext(AccountContext);
    if (!account_context) {
        throw new Error("useAccountContext: missing context");
    }
    return account_context;
};
