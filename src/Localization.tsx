/*
Chinchón
Copyright (C) 2026 Adrián Romero
SPDX-License-Identifier: MIT
*/

import {
    Accessor,
    Component,
    createContext,
    createMemo,
    createSignal,
    JSX,
    Setter,
    useContext,
} from "solid-js";

import * as i18n from "@solid-primitives/i18n";
import es_dict from "./i18n/es.json";
import en_dict from "./i18n/en.json";

const dictionaries = {
    es: es_dict,
    en: en_dict,
};

export type Locale = keyof typeof dictionaries;

type I18NContextValue = {
    t: i18n.Translator<typeof es_dict, string>;
    locale: Accessor<Locale>;
    set_locale: Setter<Locale>;
};

const I18NContext = createContext<I18NContextValue>();

type I18NProviderProps = {
    children: JSX.Element;
};

export const I18NProvider: Component<I18NProviderProps> = props => {
    const [locale, set_locale] = createSignal<Locale>("es");

    //TODO:  SolidJS se queja de  que computaciones fuera de un render no se decartan nunca
    const dict = createMemo(() => i18n.flatten(dictionaries[locale()]));

    const t = i18n.translator(dict, i18n.resolveTemplate);
    const value = { t, locale, set_locale };

    return (
        <I18NContext.Provider value={value}>
            {props.children}
        </I18NContext.Provider>
    );
};
export default I18NProvider;

export const useI18N = () => {
    const context = useContext(I18NContext);
    if (!context) {
        throw new Error("I18NContext debe usarse dentro de I18NProvider");
    }
    return context;
};
