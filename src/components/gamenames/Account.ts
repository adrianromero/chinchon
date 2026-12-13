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

// El orden fija los índices que se guardan en los perfiles y se envían a la sala.
export const avatars = [
    "01-rey.png",
    "02-dama.png",
    "03-sota.png",
    "04-caballera.png",
    "05-bufon.png",
    "06-mercader.png",
    "07-erudito.png",
    "08-halconera.png",
    "09-marinero.png",
    "10-abadesa.png",
    "11-monje.png",
    "12-guerrero.png",
    "13-piloto.png",
    "14-hidalgo.png",
    "15-monja.png",
    "16-sirvienta.png",
    "17-estudiante.png",
    "18-ladrona.png",
    "19-mesonero.png",
    "20-alfarera.png",
    "21-curandera.png",
    "22-herrera.png",
    "23-arquera.png",
    "24-impresora.png",
    "25-musica.png",
    "26-pastor.png",
    "27-cocinero.png",
    "28-cantero.png",
    "29-mensajero.png",
    "30-barbero.png",
].map(file => `${import.meta.env.BASE_URL}images/avatares/${file}`);

export function normalizeAvatarIndex(index: number): number {
    return index % avatars.length;
}

export function avatarUrl(index: number): string {
    return avatars[normalizeAvatarIndex(index)];
}

export type Account = {
    name: string;
    avatar: number;
};

export type AccountContextType =
    [() => Account, (account: Account) => void] | null;

export const AccountContext = createContext<AccountContextType>(null);

export const useAccountContext = () => {
    const account_context = useContext(AccountContext);
    if (!account_context) {
        throw new Error("useAccountContext: missing context");
    }
    return account_context;
};
