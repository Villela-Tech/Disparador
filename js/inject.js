// ========================================
// CÓDIGO PRINCIPAL DE INJEÇÃO NO WHATSAPP
// ========================================
// Este arquivo é injetado no WhatsApp Web e acessa suas APIs internas

// ========================================
// FUNÇÕES DE VERIFICAÇÃO DE ESTADO
// ========================================
// Verifica se o WhatsApp Web está carregado
const isWhatsappLoaded = () => (document.querySelector('#pane-side') ? true : false);

// Verifica se o Webpack (sistema de módulos do WhatsApp) está carregado
const isWebpackLoaded = () => ('function' === typeof webpackJsonp || window.webpackChunkwhatsapp_web_client || window.require);

// Função de delay para aguardar carregamento
const sleep = (ms) => new Promise(res => setTimeout(res, ms));

// ========================================
// FUNÇÕES DE CONSOLE PERSONALIZADAS
// ========================================
// Console com cores para diferentes tipos de mensagem
console.logSuccess = (message) => console.log(`%c${message}`, 'color: lightGreen; font-weight: bold; font-size: 14px;');
console.logError = (message) => console.log(`%c${message}`, 'color: red; font-weight: bold;');
console.logWarn = (message) => console.log(`%c${message}`, 'color: orange; font-weight: bold;');

// ========================================
// INICIALIZAÇÃO DO STORE DO WHATSAPP
// ========================================
// Função principal para inicializar o acesso às APIs internas do WhatsApp
const initStore = function (useOldMethod = true) {
    if (useOldMethod) {
        return initStoreOld(); // Método antigo (mais compatível)
    } else {
        return initStoreNew(); // Método novo (mais eficiente)
    }
}

// ========================================
// MÉTODO ANTIGO DE INICIALIZAÇÃO
// ========================================
// Método mais compatível com versões antigas do WhatsApp Web
const initStoreOld = function () {
    const inject = function () {
        return (
            // Gera ID único para o módulo
            (inject.mID = Math.random().toString(36).substring(7)),
            (inject.mObj = {}),
            
            // Injeta no sistema de módulos do WhatsApp
            (window.webpackChunkbuild || window.webpackChunkwhatsapp_web_client).push([
                [inject.mID],
                {},
                function (i) {
                    // Mapeia todos os módulos disponíveis
                    Object.keys(i.m).forEach(function (n) {
                        inject.mObj[n] = i(n);
                    });
                },
            ]),
            
            // Retorna objeto com acesso aos módulos
            {
                modules: inject.mObj,
                constructors: inject.cArr,
                
                // Função para encontrar módulos específicos
                findModule: function (i) {
                    let obj = [];
                    return (
                        Object.keys(inject.mObj).forEach(function (a) {
                            let element = inject.mObj[a];
                            if (void 0 !== element)
                                if ("string" == typeof i) {
                                    // Busca por string (nome do módulo)
                                    if ("object" == typeof element.default)
                                        for (let e in element.default) e == i && obj.push(element);
                                    for (let e in element) e == i && obj.push(element);
                                } else {
                                    // Busca por função (filtro)
                                    if ("function" != typeof i)
                                        throw new TypeError(
                                            "findModule can only find via string and function, " +
                                            typeof i +
                                            " was passed"
                                        );
                                    i(element) && obj.push(element);
                                }
                        }),
                        obj
                    );
                },
                
                // Função para obter módulo por ID
                get: function (i) {
                    return inject.mObj[i];
                },
            }
        );
    };

    return new Promise((resolve, reject) => {
        try {
            if (window.require && window.importDefault) {
                // Create store by importing whatsapp collection
                const e = (e) => window.require(e);
                const i = (e) => window.importDefault(e);

                let opaqueModule = null;
                let prepModule = null;
                try { opaqueModule = e("WAWebMediaOpaqueData"); } catch (err) {}
                try { prepModule = e("WAWebPrepRawMedia"); } catch (err) {}
                window.Store = {
                    Chat: e("WAWebChatCollection")?.ChatCollection,
                    Contact: e("WAWebContactCollection")?.ContactCollection,
                    Msg: e("WAWebMsgCollection")?.MsgCollection,
                    MsgKey: i("WAWebMsgKey"),
                    BusinessProfile: e("WAWebBusinessProfileCollection")?.BusinessProfileCollection,
                    GroupMetadata: i("WAWebGroupMetadataCollection"),
                    TextMsgChatAction: e("WAWebSendTextMsgChatAction"),
                    MediaCollection: i("WAWebAttachMediaCollection"),
                    UserConstructor: i("WAWebWid"),
                    EnumTypes: e("WAWebWamEnumMediaPickerOriginType"),
                    MediaPrep: e("WAWebMediaPrep"),
                    PrepRawMedia: prepModule?.prepRawMedia || prepModule?.default?.prepRawMedia || prepModule,
                    MsgType: e("WAWebMsgType")?.MSG_TYPE,
                    OpaqueData: opaqueModule?.createFromData ? opaqueModule : (opaqueModule?.default || null),
                };

                if (window.Store) {
                    window.Store.InitType = "old_method_1";
                }
            } else {
                // Create store using inject function
                let mR = inject();
                window.Store = Object.assign({}, mR.findModule(e => e.default && e.default.Chat)[0]?.default || {});
                window.Store.MediaCollection = mR.findModule(e => e.default && e.default.prototype?.processAttachments)[0]?.default;
                window.Store.UserConstructor = mR.findModule(e => e.default && e.default.prototype?.isServer && e.default.prototype?.isUser)[0]?.default;
                window.Store.TextMsgChatAction = mR.findModule("sendTextMsgToChat")[0];
                window.Store.WidFactory = mR.findModule("createWid")[0];
                window.Store.Cmd = mR.findModule("Cmd")[0]?.Cmd;
                window.Store.ChatState = mR.findModule("sendChatStateComposing")[0];
                window.Store.ContactMethods = mR.findModule("getUserid")[0];
                window.Store.ChatHelper = mR.findModule("findChat")[0];
                window.Store.EnumTypes = mR.findModule("MEDIA_PICKER_ORIGIN_TYPE")[0];
                window.Store.MenuClasses = mR.findModule(e => e?.default?.menu && e?.default?.item ? e.default : null)[0]?.default;
                window.Store.MediaPrep = mR.findModule(e => e?.MediaPrep || e?.default?.MediaPrep)[0]?.MediaPrep || mR.findModule(e => e?.default?.prototype?.waitForPrep)[0]?.default;
                const prepModule = mR.findModule(e => typeof e?.prepRawMedia === "function" || typeof e?.default?.prepRawMedia === "function")[0];
                window.Store.PrepRawMedia = prepModule?.prepRawMedia || prepModule?.default?.prepRawMedia || null;
                const opaqueModule = mR.findModule(e => typeof e?.createFromData === "function" || typeof e?.default?.createFromData === "function")[0];
                window.Store.OpaqueData = typeof opaqueModule?.createFromData === "function" ? opaqueModule : (opaqueModule?.default || null);
                window.Store.MsgType = mR.findModule(e => e?.MSG_TYPE || e?.IMAGE)[0]?.MSG_TYPE || mR.findModule(e => e?.default?.IMAGE)[0]?.default;

                if (window.Store) {
                    window.Store.InitType = "old_method_2";
                }
            }

            // Extend Store functionality
            if (window.Store?.Chat?.modelClass?.prototype) {
                window.Store.Chat.modelClass.prototype.sendMessage = function (e) {
                    window.Store.TextMsgChatAction.sendTextMsgToChat(this, ...arguments);
                };
            }

            if (window.Store?.Chat && !window.Store.Chat._find) {
                window.Store.Chat._findAndParse = window.Store.BusinessProfile?._findAndParse;
                window.Store.Chat._find = window.Store.BusinessProfile?._find;
            }

            resolve();
        } catch (error) {
            reject("InjectJS :: initStoreOld :: Error :: " + error);
        }
    });
}

const initStoreNew = function () {
    let neededObjects = [
        { id: "MediaCollection", module: "WAWebAttachMediaCollection", conditions: (module) => (module.default && module.default.prototype && (module.default.prototype.processFiles !== undefined || module.default.prototype.processAttachments !== undefined)) ? module.default : null },
        { id: "Archive", module: "WAWebSetArchiveChatAction", conditions: (module) => (module.setArchive) ? module : null },
        { id: "Block", module: "WAWebBlockContactUtils", conditions: (module) => (module.blockContact && module.unblockContact) ? module : null },
        { id: "ChatUtil", module: "WAWebSendClearChatAction", conditions: (module) => (module.sendClear) ? module : null },
        { id: "GroupInvite", module: "WAWebGroupInviteJob", conditions: (module) => (module.queryGroupInviteCode) ? module : null },
        { id: "Wap", module: "WAWebCreateGroupAction", conditions: (module) => (module.createGroup) ? module : null },
        { id: "State", module: "WAWebSocketModel", conditions: (module) => (module.STATE && module.STREAM) ? module : null },
        { id: "_Presence", module: "WAWebContactPresenceBridge", conditions: (module) => (module.setPresenceAvailable && module.setPresenceUnavailable) ? module : null },
        { id: "WapDelete", module: "WAWebChatDeleteBridge", conditions: (module) => (module.sendConversationDelete && module.sendConversationDelete.length == 2) ? module : null },
        { id: "WapQuery", module: "WAWebQueryExistsJob", conditions: (module) => (module.queryExist) ? module : ((module.default && module.default.queryExist) ? module.default : null) },
        { id: "UserConstructor", module: "WAWebWid", conditions: (module) => (module.default && module.default.prototype && module.default.prototype.isServer && module.default.prototype.isUser) ? module.default : null },
        { id: "SendTextMsgToChat", module: "WAWebSendTextMsgChatAction", resolver: (module) => module.sendTextMsgToChat },
        { id: "ReadSeen", module: "WAWebUpdateUnreadChatAction", conditions: (module) => (module.sendSeen) ? module : null },
        { id: "sendDelete", module: "WAWebDeleteChatAction", conditions: (module) => (module.sendDelete) ? module.sendDelete : null },
        { id: "addAndSendMsgToChat", module: "WAWebSendMsgChatAction", conditions: (module) => (module.addAndSendMsgToChat) ? module.addAndSendMsgToChat : null },
        { id: "Catalog", module: "WAWebCatalogCollection", conditions: (module) => (module.Catalog) ? module.Catalog : null },
        { id: "MsgKey", module: "WAWebMsgKey", conditions: (module) => (module.default && module.default.toString && module.default.toString().includes('MsgKey error: obj is null/undefined')) ? module.default : null },
        { id: "Parser", module: "WAWebE2EProtoUtils", conditions: (module) => (module.convertToTextWithoutSpecialEmojis) ? module.default : null },
        { id: "Builders", module: "WAWebProtobufsE2E.pb", conditions: (module) => (module.TemplateMessage && module.HydratedFourRowTemplate) ? module : null },
        { id: "Me", module: "WAWebUserPrefsMeUser", conditions: (module) => (module.PLATFORMS && module.Conn) ? module.default : null },
        { id: "MyStatus", module: "WAWebContactStatusBridge", conditions: (module) => (module.getStatus && module.setMyStatus) ? module : null },
        { id: "ChatStates", module: "WAWebChatStateBridge", conditions: (module) => (module.sendChatStatePaused && module.sendChatStateRecording && module.sendChatStateComposing) ? module : null },
        { id: "GroupActions", module: "WAWebExitGroupAction", conditions: (module) => (module.sendExitGroup && module.localExitGroup) ? module : null },
        { id: "Participants", module: "WAWebGroupsParticipantsApi", conditions: (module) => (module.addParticipants && module.removeParticipants && module.promoteParticipants && module.demoteParticipants) ? module : null },
        { id: "WidFactory", module: "WAWebWidFactory", conditions: (module) => (module.isWidlike && module.createWid && module.createWidFromWidLike) ? module : null },
        { id: "Sticker", module: "WAWebStickerPackCollection", resolver: m => m.StickerPackCollection, conditions: (module) => (module.default && module.default.Sticker) ? module.default.Sticker : null },
        { id: "UploadUtils", module: "WAWebUploadManager", conditions: (module) => (module.default && module.default.encryptAndUpload) ? module.default : null }
    ];

    return new Promise((resolve, reject) => {
        try {
            const e = (m) => require("__debug").modulesMap[m] || false;

            const shouldRequire = m => {
                const a = e(m);
                if (!a) return false;
                return a.dependencies != null && a.depPosition >= a.dependencies.length
            };

            neededObjects.map((needObj) => {
                const m = needObj.module;
                if (!m) return;
                if (!e(m)) return;
                if (shouldRequire(m)) {
                    let neededModule = require(m)
                    needObj.foundedModule = neededModule;
                }
            });

            window.Store = {
                ...{ ...require("WAWebCollections") },
                ...(window.Store || {})
            }

            neededObjects.forEach((needObj) => {
                if (needObj.foundedModule) {
                    window.Store[needObj.id] = needObj.resolver ? needObj.resolver(needObj.foundedModule) : needObj.foundedModule;
                }
            });

            if (window.Store.Chat) {
                window.Store.Chat.modelClass.prototype.sendMessage = function (e) {
                    window.Store.SendTextMsgToChat(this, ...arguments);
                }
            }

            if (window.Store) {
                window.Store.InitType = "new_method";
            }

            resolve();
        } catch (error) {
            reject("InjectJS :: initStoreNew :: Error :: " + error);
        }
    });
}

// O require do WhatsApp aceita o nome do módulo (WAWebPrepRawMedia).
// O `require` solto deste arquivo não é o do WhatsApp.
function getWaRequire() {
    if (typeof window.__senderWaRequire === "function" && window.__senderWaRequire.m) {
        return window.__senderWaRequire;
    }

    const chunk = window.webpackChunkwhatsapp_web_client || window.webpackChunkbuild;
    if (chunk && typeof chunk.push === "function") {
        try {
            chunk.push([["senderReq_" + Date.now()], {}, function (req) {
                if (req && req.m) window.__senderWaRequire = req;
            }]);
        } catch (e) {}
    }

    if (typeof window.__senderWaRequire === "function") return window.__senderWaRequire;
    if (typeof window.require === "function") return window.require;
    return null;
}

function loadWaModule(name) {
    if (typeof window.require === "function") {
        try {
            const named = window.require(name);
            if (named) return named;
        } catch (e) {}
    }

    const req = getWaRequire();
    if (!req) return null;

    try {
        const direct = req(name);
        if (direct) return direct;
    } catch (e) {}

    try {
        const debug = req("__debug");
        const entry = debug && debug.modulesMap ? debug.modulesMap[name] : null;
        if (!entry) return null;
        if (typeof entry === "function" || (entry && (entry.prepRawMedia || entry.createFromData || entry.default))) {
            return entry;
        }
        const moduleId = entry.moduleId != null ? entry.moduleId : entry.id;
        if (moduleId != null) return req(moduleId);
    } catch (e) {}

    return null;
}

function findWaExport(test) {
    if (window.__senderModuleScan) {
        return window.__senderModuleScan.find(item => item && test(item)) || null;
    }

    const req = getWaRequire();
    if (!req || !req.m) return null;

    const found = [];
    Object.keys(req.m).forEach(function (id) {
        let mod = null;
        try { mod = req(id); } catch (e) { return; }
        if (!mod) return;
        if (typeof mod.prepRawMedia === "function" || typeof mod.createFromData === "function" || typeof mod.default?.createFromData === "function" || typeof mod.default?.prepRawMedia === "function") {
            found.push(mod);
        }
    });
    if (found.length) window.__senderModuleScan = found;
    return found.find(item => test(item)) || null;
}

function findPrepRawMedia() {
    if (typeof window.__senderPrepRawMedia === "function") return window.__senderPrepRawMedia;
    if (typeof window.Store?.PrepRawMedia === "function") {
        window.__senderPrepRawMedia = window.Store.PrepRawMedia;
        return window.__senderPrepRawMedia;
    }

    const named = loadWaModule("WAWebPrepRawMedia");
    const namedFn = named?.prepRawMedia || named?.default?.prepRawMedia;
    if (typeof namedFn === "function") {
        window.__senderPrepRawMedia = namedFn.bind(named?.prepRawMedia ? named : named.default);
        return window.__senderPrepRawMedia;
    }

    const scanned = findWaExport(mod => typeof mod.prepRawMedia === "function" || typeof mod.default?.prepRawMedia === "function");
    const scannedFn = scanned?.prepRawMedia || scanned?.default?.prepRawMedia;
    if (typeof scannedFn === "function") {
        window.__senderPrepRawMedia = scannedFn.bind(scanned.prepRawMedia ? scanned : scanned.default);
        return window.__senderPrepRawMedia;
    }

    return null;
}

function findOpaqueData() {
    if (window.__senderOpaqueData && typeof window.__senderOpaqueData.createFromData === "function") {
        return window.__senderOpaqueData;
    }
    if (window.Store?.OpaqueData && typeof window.Store.OpaqueData.createFromData === "function") {
        window.__senderOpaqueData = window.Store.OpaqueData;
        return window.__senderOpaqueData;
    }

    const names = ["WAWebMediaOpaqueData", "WAWebOpaqueData"];
    for (let i = 0; i < names.length; i++) {
        const mod = loadWaModule(names[i]);
        const candidate = typeof mod?.createFromData === "function" ? mod : mod?.default;
        if (candidate && typeof candidate.createFromData === "function") {
            window.__senderOpaqueData = candidate;
            return candidate;
        }
    }

    const scanned = findWaExport(mod => typeof mod.createFromData === "function" || typeof mod.default?.createFromData === "function");
    const candidate = typeof scanned?.createFromData === "function" ? scanned : scanned?.default;
    if (candidate && typeof candidate.createFromData === "function") {
        window.__senderOpaqueData = candidate;
        return candidate;
    }

    return null;
}

// Init ProSender Object function
const initProSender = function () {
    // Initalize ProSender object
    window.ProSender = { lastRead: {} };

    // Send media attachment. Cada método fica isolado: se a API interna do WhatsApp
    // mudou, o envio continua pelos próximos caminhos em vez de abortar no primeiro erro.
    window.ProSender.sendAttachment = async function (mediaBlob, chatid, caption, waitTillSend) {
        const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
        const errors = [];

        if (!mediaBlob) throw new Error("mediaBlob is required");

        const normalizeChatId = (chatId) => {
            if (chatId && typeof chatId === 'object' && chatId._serialized) {
                return chatId._serialized;
            }
            let normalized = String(chatId ?? "").trim();
            if (!normalized) throw new Error("chatid vazio");
            return /@(?:c\.us|g\.us|lid)$/.test(normalized) ? normalized :
                   normalized.includes("-") ? normalized.replace(/[^\d-]/g, "") + "@g.us" :
                   normalized.replace(/\D/g, "") + "@c.us";
        };

        const normalizedChatId = normalizeChatId(chatid);
        const isImageAttachment = (mediaBlob.type || "").toLowerCase().startsWith("image/");
        if (isImageAttachment) caption = "";

        const chatModels = () => {
            const collection = window.Store?.Chat;
            if (!collection) return [];
            if (typeof collection.getModelsArray === "function") return collection.getModelsArray();
            if (Array.isArray(collection.models)) return collection.models;
            if (Array.isArray(collection._models)) return collection._models;
            return [];
        };

        const phoneDigitsOf = (chat) => {
            const values = [
                chat?.id?.user,
                chat?.id?._serialized,
                chat?.contact?.phoneNumber?.user,
                chat?.contact?.phoneNumber?._serialized,
                chat?.contact?.id?.user,
                chat?.contact?.userid
            ];
            return values.map(value => String(value || "").replace(/\D/g, "")).filter(value => value.length >= 8);
        };

        const samePhone = (jid, chat) => {
            const target = String(jid || "").replace(/\D/g, "");
            if (target.length < 8) return false;
            const tail = target.slice(-11);
            return phoneDigitsOf(chat).some(digits => digits.endsWith(tail) || tail.endsWith(digits.slice(-11)));
        };

        const resolveChatForAttachment = async (jid) => {
            let chat = window.Store?.Chat?.get?.(jid);
            const wid = window.Store?.WidFactory?.createWid ? window.Store.WidFactory.createWid(jid) : null;
            if (!chat && wid && window.Store?.Chat?.get) {
                try { chat = window.Store.Chat.get(wid); } catch (e) {}
            }
            if (!chat && window.Store?.Chat?._find) {
                try { chat = await window.Store.Chat._find(jid); } catch (e) {}
                if (!chat && wid) {
                    try { chat = await window.Store.Chat._find(wid); } catch (e2) {}
                }
            }
            if (!chat && window.Store?.Chat?.find) {
                try { chat = await window.Store.Chat.find(jid); } catch (e) {}
                if (!chat && wid) {
                    try { chat = await window.Store.Chat.find(wid); } catch (e2) {}
                }
            }
            if (chat) return chat;

            // O número @c.us não existe mais no WhatsApp atual: o chat aberto usa @lid.
            const models = chatModels();
            chat = models.find(model => samePhone(jid, model)) || null;
            if (chat) return chat;

            let active = null;
            try { active = window.Store?.Chat?.getActive?.() || null; } catch (e) {}
            if (!active) active = models.find(model => model && (model.active || model.isActive)) || null;
            return active || null;
        };

        const captionOptions = () => {
            if (caption && /\S/.test(caption)) {
                return { caption, isCaptionByUser: true };
            }
            return {};
        };

        const finish = async () => {
            if (waitTillSend) {
                const startTime = Date.now();
                while (Date.now() - startTime < 4000) await sleep(250);
            }
            return { is_attachments_sent: "YES", comments: "" };
        };

        // Método 1: WAWebPrepRawMedia. O WhatsApp tirou prepRawMedia de WAWebMediaPrep.
        try {
            const prepRawMedia = findPrepRawMedia();
            const OpaqueData = findOpaqueData();
            const chat = await resolveChatForAttachment(normalizedChatId);
            if (!prepRawMedia) throw new Error("prepRawMedia não encontrado");
            if (!OpaqueData) throw new Error("OpaqueData não encontrado");
            if (!chat) throw new Error("Chat não encontrado para " + normalizedChatId);

            const mime = (mediaBlob.type || "application/octet-stream").toLowerCase();
            const isImage = mime.startsWith("image/");
            const isVideo = mime.startsWith("video/");
            const isAudio = mime.startsWith("audio/");
            const filename = mediaBlob.name || "arquivo";
            const opaque = await OpaqueData.createFromData(mediaBlob, mime);
            const prepOptions = {
                asDocument: !isImage && !isVideo && !isAudio,
                isAudio: isAudio,
                asGif: false,
                asSticker: false,
                isPtt: false
            };
            if (!isImage && !isVideo && !isAudio) prepOptions.filename = filename;
            const prepared = prepRawMedia(opaque, prepOptions);
            if (prepared?.waitForPrep) await prepared.waitForPrep();
            if (typeof prepared?.sendToChat !== "function") {
                throw new Error("prepRawMedia não expôs sendToChat");
            }

            const options = {
                ...captionOptions(),
                type: isImage ? "image" : isVideo ? "video" : isAudio ? "audio" : "document",
                addEvenWhilePreparing: false
            };
            if (!isImage && !isVideo && !isAudio) {
                options.filename = filename;
            }

            try {
                if (prepared.sendToChat.length <= 1) {
                    await prepared.sendToChat({ chat, options });
                } else {
                    await prepared.sendToChat(chat, options);
                }
            } catch (sendError) {
                if (prepared.sendToChat.length <= 1) {
                    await prepared.sendToChat(chat, options);
                } else {
                    await prepared.sendToChat({ chat, options });
                }
            }
            return await finish();
        } catch (error) {
            errors.push(error);
            console.warn("sendAttachment :: prepRawMedia falhou", error);
        }

        // Método 2: construtor MediaPrep antigo
        try {
            const MediaPrepClass = window.Store?.MediaPrep?.MediaPrep || window.Store?.MediaPrep;
            const msgTypes = window.Store?.MsgType;
            const chat = await resolveChatForAttachment(normalizedChatId);
            if (typeof MediaPrepClass === "function" && msgTypes && chat) {
                const mime = (mediaBlob.type || "").toLowerCase();
                const msgType = mime.startsWith("image/") ? msgTypes.IMAGE
                    : mime.startsWith("video/") ? msgTypes.VIDEO
                    : mime.startsWith("audio/") ? msgTypes.AUDIO
                    : msgTypes.DOCUMENT;
                const mediaPrep = new MediaPrepClass(msgType, Promise.resolve({
                    mediaBlob,
                    type: msgType,
                    mimetype: mediaBlob.type,
                    size: mediaBlob.size
                }));
                if (mediaPrep.waitForPrep) await mediaPrep.waitForPrep();
                const options = { type: msgType, ...captionOptions() };
                try {
                    await mediaPrep.sendToChat(chat, options);
                } catch (e) {
                    await mediaPrep.sendToChat({ chat, options });
                }
                return await finish();
            }
        } catch (error) {
            errors.push(error);
            console.warn("sendAttachment :: MediaPrep falhou", error);
        }

        // Método 3: WPP, quando a página tiver essa biblioteca
        try {
            if (window.WPP?.chat?.sendFileMessage) {
                const base64Data = await new Promise((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onload = () => resolve(reader.result);
                    reader.onerror = reject;
                    reader.readAsDataURL(mediaBlob);
                });
                const fileOptions = {
                    createChat: true,
                    caption: caption && /\S/.test(caption) ? caption : undefined
                };
                if (!isImageAttachment) fileOptions.filename = mediaBlob.name || "file";
                await window.WPP.chat.sendFileMessage(normalizedChatId, base64Data, fileOptions);
                return await finish();
            }
        } catch (error) {
            errors.push(error);
            console.warn("sendAttachment :: WPP falhou", error);
        }

        // Método 4: MediaCollection
        try {
            const chat = await resolveChatForAttachment(normalizedChatId);
            if (chat && typeof window.Store?.MediaCollection === "function") {
                const mc = new window.Store.MediaCollection(chat);
                let processed = false;
                if (mc.processAttachmentsForChat) {
                    try { await mc.processAttachmentsForChat([{ file: mediaBlob }], undefined, chat); processed = true; } catch (e) {}
                }
                if (!processed && mc.processAttachments) {
                    try { await mc.processAttachments([{ file: mediaBlob }], chat); processed = true; } catch (e) {
                        try { await mc.processAttachments([{ file: mediaBlob }]); processed = true; } catch (e2) {}
                    }
                }
                if (!processed && mc.processFiles) {
                    try { await mc.processFiles([{ file: mediaBlob }], chat); processed = true; } catch (e) {}
                }
                const media = (mc.getValidMedias?.() ?? mc._models ?? mc.models ?? [])[0];
                if (media) {
                    const captionObject = captionOptions();
                    if (typeof media.sendToChat === "function") {
                        await media.sendToChat(chat, captionObject);
                        return await finish();
                    }
                    if (typeof window.Store?.addAndSendMsgToChat === "function") {
                        if (typeof media.upload === "function") {
                            try { await media.upload(); } catch (e) {}
                        }
                        await window.Store.addAndSendMsgToChat(chat, media, captionObject);
                        return await finish();
                    }
                }
            }
        } catch (error) {
            errors.push(error);
            console.warn("sendAttachment :: MediaCollection falhou", error);
        }

        // Método 5: anexa pelo input de arquivo do próprio WhatsApp Web
        try {
            await window.ProSender.sendAttachmentThroughDom(mediaBlob, caption);
            return await finish();
        } catch (error) {
            errors.push(error);
            console.warn("sendAttachment :: DOM falhou", error);
        }

        const message = errors.map(error => error && (error.message || String(error))).filter(Boolean).join(" | ");
        const failure = new Error(message || "Não foi possível enviar o anexo");
        console.error("Error in sendAttachment:", failure);
        throw failure;
    };

    window.ProSender.sendAttachmentThroughDom = async function (file, caption) {
        const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
        const mime = (file.type || "").toLowerCase();
        const menuLabels = mime.startsWith("image/") || mime.startsWith("video/")
            ? ["Fotos e vídeos", "Fotos e videos", "Photos & videos", "Photos and videos"]
            : mime.startsWith("audio/")
                ? ["Áudio", "Audio"]
                : ["Documento", "Document"];

        const openAttachMenu = () => {
            const iconNames = ["plus-rounded", "plus", "attach-menu-plus", "clip", "attach"];
            for (const iconName of iconNames) {
                const icon = document.querySelector(`#main span[data-icon="${iconName}"], footer span[data-icon="${iconName}"]`);
                if (!icon) continue;
                (icon.closest("button") || icon.parentElement).click();
                return true;
            }
            const attachLabels = ["Anexar", "Attach", "Adjuntar"];
            for (const label of attachLabels) {
                const button = document.querySelector(`#main button[aria-label="${label}"], button[aria-label="${label}"]`);
                if (!button) continue;
                button.click();
                return true;
            }
            return false;
        };

        const labelMatches = (element, label) => {
            if (!element) return false;
            const aria = (element.getAttribute("aria-label") || "").trim();
            const text = (element.innerText || "").trim();
            return aria === label || text === label;
        };

        const allFileInputs = () => {
            const inputs = [...document.querySelectorAll('input[type="file"]')];
            document.querySelectorAll("*").forEach(element => {
                if (!element.shadowRoot) return;
                inputs.push(...element.shadowRoot.querySelectorAll('input[type="file"]'));
            });
            return inputs;
        };

        const inputFromLabel = () => {
            const elements = [...document.querySelectorAll("button, div[role='button'], li, span")];
            for (const label of menuLabels) {
                const matches = elements.filter(element => labelMatches(element, label));
                for (const match of matches) {
                    let node = match;
                    for (let depth = 0; depth < 5 && node; depth++) {
                        const hostText = (node.innerText || "").trim();
                        if (node.querySelector && hostText.length > 0 && hostText.length < 80) {
                            const input = node.querySelector('input[type="file"]');
                            if (input) return input;
                        }
                        node = node.parentElement;
                    }
                }
            }
            return null;
        };

        const inputFromAccept = () => {
            const inputs = allFileInputs();
            const acceptOf = (input) => (input.getAttribute("accept") || "").toLowerCase();
            const wantsImage = mime.startsWith("image/") || mime.startsWith("video/");
            if (wantsImage) {
                return inputs.find(input => acceptOf(input).includes("image")) || null;
            }
            return inputs.find(input => {
                const accept = acceptOf(input);
                const imageOnly = accept.includes("image") && accept !== "*" && accept !== "*/*";
                if (imageOnly) return false;
                return accept === "*" || accept === "*/*" || accept === "" || accept.includes("pdf") || accept.includes("application") || !accept.includes("image");
            }) || null;
        };

        if (!inputFromLabel() && !inputFromAccept()) {
            if (!openAttachMenu()) throw new Error("Botão de anexar não encontrado");
        }

        let input = null;
        const findDeadline = Date.now() + 3000;
        while (Date.now() < findDeadline) {
            input = inputFromLabel() || inputFromAccept();
            if (input) break;
            await sleep(150);
        }
        if (!input) throw new Error("Campo de arquivo do menu não encontrado");

        const visibleSendButtons = () => [...document.querySelectorAll(
            'span[data-icon="send"], span[data-icon="wds-ic-send-filled"], span[data-icon="wds-ic-send"], [aria-label="Enviar"], [aria-label="Send"]'
        )].map(icon => icon.closest("button, div[role='button']") || icon).filter(button => button && button.offsetParent !== null);

        const buttonsBefore = new Set(visibleSendButtons());
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "files")?.set;
        const transfer = new DataTransfer();
        transfer.items.add(file);
        if (setter) setter.call(input, transfer.files);
        else input.files = transfer.files;
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.dispatchEvent(new Event("change", { bubbles: true }));

        let sendButton = null;
        const deadline = Date.now() + 10000;
        while (Date.now() < deadline) {
            const buttons = visibleSendButtons();
            sendButton = buttons.find(button => !buttonsBefore.has(button)) || null;
            if (sendButton) break;
            await sleep(200);
        }
        if (!sendButton) {
            document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape", keyCode: 27, bubbles: true }));
            throw new Error("Pré-visualização do anexo não abriu");
        }

        if (caption && /\S/.test(caption)) {
            const captionBox = document.querySelector(
                'div[contenteditable="true"][data-tab="10"], [data-testid="media-caption-input-container"] div[contenteditable="true"]'
            );
            if (captionBox) {
                captionBox.focus();
                document.execCommand("insertText", false, caption);
                await sleep(150);
            }
        }

        sendButton.click();
        await sleep(800);
    };

    window.ProSender._isContact = function (obj, isAddressBookContact) {
        if (obj) {
            return obj.id?.server === 'c.us'
                && obj.isBusiness !== true
                && obj.isAddressBookContact === isAddressBookContact;
        }
        return false;
    }

    window.ProSender._serializeContact = function (obj) {
        if (obj) {
            return {
                id: obj.id,
                server: obj.id?.server,
                number: obj.id?.user,
                name: obj.name || obj.pushname || obj.formattedTitle || 'Unkown'
            }
        }
        return {};
    }

    // Get unsaved contacts
    window.ProSender.getMyUnsavedContacts = function () {
        return window.Store.Contact
            .filter(contact => window.ProSender._isContact(contact, 0))
            .map(contact => window.ProSender._serializeContact(contact));
    }

    // Get all contacts
    window.ProSender.getAllContacts = function () {
        return window.Store.Contact
            .filter(contact => window.ProSender._isContact(contact, 1))
            .map(contact => window.ProSender._serializeContact(contact));
    }

    // to get the recent chats based on contact or group
    window.ProSender.getRecentChats = function () {
        return window.Store.Chat
            .filter(chat => chat && window.ProSender._isContact(chat.contact, 1))
            .map(chat => window.ProSender._serializeContact(chat.contact));
    }

    window.ProSender._isGroup = function (obj) {
        if (obj) {
            return obj.id?.server === 'g.us' || obj.groupMetadata;
        }
        return false;
    }

    window.ProSender._serializeGroup = function (obj) {
        if (obj) {
            return {
                id: obj.id,
                name: obj.name || obj.formattedTitle || 'Unkown',
                attributes: obj.attributes,
                groupMetadata: obj.groupMetadata
            }
        }
        return {};
    }

    // Get all groups
    window.ProSender.getAllGroups = function () {
        return window.Store.Chat
            .filter(chat => window.ProSender._isGroup(chat))
            .map(chat => window.ProSender._serializeGroup(chat));
    };

    // Get group by id
    window.ProSender.getGroupById = function (group_id) {
        return window.ProSender.getAllGroups().find(group => group.id._serialized === group_id);
    }

    // Get group contacts
    window.ProSender.getGroupContacts = function (group_id, callback) {
        let group = window.ProSender.getGroupById(group_id);
        if (group) {
            let participants = group.groupMetadata?.participants || [];
            return participants.map(p => p.contact && window.ProSender._serializeContact(p.contact));
        }
        return [];
    };

    // Get group name
    window.ProSender.getGroupName = function (group_id) {
        let group = window.ProSender.getGroupById(group_id);
        return group ? group.name : 'Group';
    }

    // Get chat (group or contact) by id
    window.ProSender.getChat = function (id, done) {
        id = typeof id == "string" ? id : id._serialized;
        const found = window.Store.Chat.get(id);
        found.sendMessage = (found.sendMessage) ? found.sendMessage : function () { return window.Store.sendMessage.apply(this, arguments); };
        if (done !== undefined) done(found);
        return found;
    }

    // Send a message
    window.ProSender.sendMessage = function (id, message) {
        return new Promise(async (resolve, reject) => {
            try {
                const chatId = typeof id == "string" ? id : id._serialized;

                // Tenta obter o chat do Store (já carregado em memória)
                let chat = window.Store.Chat.get(chatId);

                // Fallback: busca o chat assincronamente se não estiver no Store
                if (!chat && window.Store.Chat._find) {
                    try { chat = await window.Store.Chat._find(chatId); } catch(e) {}
                }
                if (!chat && window.Store.Chat.find) {
                    try { chat = await window.Store.Chat.find(chatId); } catch(e) {}
                }

                if (chat !== undefined && chat !== null) {
                    // Garante que o método sendMessage está disponível no objeto
                    if (!chat.sendMessage) {
                        chat.sendMessage = function() {
                            window.Store.TextMsgChatAction.sendTextMsgToChat(this, ...arguments);
                        };
                    }
                    chat.sendMessage(message);
                    resolve();
                } else {
                    reject("chat or group not found: " + chatId);
                }
            } catch (err) {
                reject(err);
            }
        });
    };

    // Convert base64 string data to File
    window.ProSender.base64toFile = function (data, fileName) {
        let arr = data.split(",");
        let mime = arr[0].match(/:(.*?);/)[1];
        let bstr = atob(arr[1]);
        let n = bstr.length;
        let u8arr = new Uint8Array(n);
        while (n--) {
            u8arr[n] = bstr.charCodeAt(n);
        }
        return new File([u8arr], fileName, { type: mime });
    }
}

// InitMain :: Load Store and ProSender
var initStoreInterval = null;
var initStoreRetryCount = 0;
var useOldMethod = true;

const initMain = function () {
    initStoreRetryCount = 0;
    initStoreInterval = setInterval(() => {
        if (isWhatsappLoaded() && isWebpackLoaded()) {

            initStore(useOldMethod)
                .then(() => {
                    initProSender();

                    // Check store and ProSender loaded or not
                    if (window.Store && window.ProSender) {
                        clearInterval(initStoreInterval);
                        handleInitMainSuccess();
                    } else {
                        initStoreRetryCount++;
                        handleInitMainError();
                    }
                })
                .catch((e) => {
                    initStoreRetryCount++;
                    handleInitMainError();
                })

        } else {
            handleInitMainError();
        }

        if (!useOldMethod && initStoreRetryCount == 5) {
            reloadInitMain(true);
        }
    }, 1000);
}

const reloadInitMain = function (method) {
    clearInterval(initStoreInterval);
    sessionStorage.removeItem('inject_pro_session');

    setTimeout(() => {
        console.logWarn(`InjectJS :: reloadInitMain :: useOldMethod = ${method}`);
        useOldMethod = method;
        initMain();
    }, 2000)
}

const handleInitMainSuccess = function () {
    const isInjectExecuted = sessionStorage.getItem('inject_pro_session');
    if (isInjectExecuted) {
        console.logSuccess("InjectJS :: initMain - Already executed in this session. Skipping...");
        return;
    } else {
        sessionStorage.setItem('inject_pro_session', 'executed');
    }

    if (isWhatsappLoaded() && window.Store && window.ProSender) {
        console.logSuccess(`InjectJS :: initMain - Success :: useOldMethod = ${useOldMethod}`);
        console.logSuccess(`InjectJS :: Init Store Type  :: ${getInitStoreType()}`);
        console.logSuccess(`InjectJS :: Whatsapp Version :: ${getWhatsappVersion()}`);

        getAllGroups();
        getAllContacts();
    }
}

const handleInitMainError = function (error = null) {
    let objName = null;
    if (!isWhatsappLoaded())
        objName = 'Whatsapp';
    else if (!isWebpackLoaded())
        objName = 'Webpack';
    else if (!window.Store)
        objName = 'Store';
    else if (!window.ProSender)
        objName = 'ProSender';

    if (error) {
        console.logError(`InjectJS :: initMain - Error :: useOldMethod = ${useOldMethod}`);
        console.error(error);
    } else if (objName) {
        console.logError(`InjectJS :: initMain - Error :: ${objName} is not loaded! :: useOldMethod = ${useOldMethod}`);
    } else {
        console.logError(`InjectJS :: initMain - Unkown Error :: useOldMethod = ${useOldMethod}`);
    }
}

// ======= CORE INJECT JS CODE ENDS HERE =======

//\\//\\//\\//\\//\\//\\//\\//\\//\\//\\//\\//\\//\\//\\//\\//\\

// ======= Pro SENDER CODE STARTS =====

// Normalize chat ID function (used in event listeners)
function normalizeChatId(chatId) {
    if (chatId && typeof chatId === 'object' && chatId._serialized) {
        return chatId._serialized;
    }
    let normalized = String(chatId ?? "").trim();
    if (!normalized) return "";
    return /@[a-z.]+$/i.test(normalized) ? normalized : 
           normalized.includes("-") ? normalized.replace(/[^\d-]/g, "") + "@g.us" : 
           (normalized = normalized.replace(/[^\d]/g, ""), normalized + "@c.us");
}

// Event Listeners and Pro Sender Functions
window.addEventListener('ProSender::init', function (e) {
    reloadInitMain(e.detail.useOldMethod);
});

window.addEventListener('ProSender::send-attachments', async function (e) {
    const attachments = e.detail.attachments;
    const caption = e.detail.caption;
    const number = e.detail.number;
    const waitTillSend = e.detail.waitTillSend;
    const fileName = e.detail.name;
    const quick = e.detail.quick;
    const normalizedChatId = normalizeChatId(number) || (typeof number === 'string' && number.includes("@lid") ? number : (number || "") + "@c.us");

    try {
        if (quick) {
            let fileData = attachments;
            if (typeof fileData === 'string') {
                try { fileData = fileData.startsWith('"') ? JSON.parse(fileData) : fileData; } catch (e) { /* já é data URL */ }
            }
            const fileBlob = await window.ProSender.base64toFile(fileData, fileName || "file");
            await window.ProSender.sendAttachment(fileBlob, normalizedChatId, caption || "", false);
            window.postMessage({
                type: "send_attachments_to_number",
                payload: { chat_id: normalizedChatId, is_attachments_sent: "YES", comments: "" }
            }, "*");
        } else {
            for (let index = 0; index < attachments.length; index++) {
                const file = attachments[index];
                let fileData = file.data;
                if (typeof fileData === 'string') {
                    try { fileData = fileData.startsWith('"') ? JSON.parse(fileData) : fileData; } catch (e) { /* já é data URL */ }
                }
                const fileBlob = await window.ProSender.base64toFile(fileData, file.name || "file");
                const currCaption = Array.isArray(caption) ? caption[index] : caption;
                await window.ProSender.sendAttachment(fileBlob, normalizedChatId, currCaption || "", waitTillSend);
            }
            window.postMessage({
                type: "send_attachments_to_number",
                payload: { chat_id: normalizedChatId, is_attachments_sent: "YES", comments: "" }
            }, "*");
        }
    } catch (error) {
        console.error(error);
        window.postMessage({
            type: "send_attachments_to_number_error",
            payload: {
                chat_id: normalizedChatId,
                error: error,
                is_attachments_sent: "NO",
                comments: "Error while sending the attachments to number"
            }
        }, "*");
    }
});


window.addEventListener("ProSender::send-message", async function (e) {
    const number = e.detail.number;
    const message = e.detail.message;
    const normalizedChatId = normalizeChatId(number);

    try {
        await window.ProSender.sendMessage(normalizedChatId, message);
        window.postMessage({
            type: "send_message_to_number",
            payload: {
                chat_id: normalizedChatId,
                is_message_sent: "YES",
                comments: ""
            }
        }, "*");
    } catch (error) {
        console.error(error);
        window.postMessage({
            type: "send_message_to_number_new_error",
            payload: {
                chat_id: normalizedChatId,
                error: error,
                is_message_sent: "NO",
                comments: "Error while sending the message to number"
            }
        }, "*");
    }
});

window.addEventListener('ProSender::send-message-to-group', async function (e) {
    const groupId = e.detail.group_id;
    const message = e.detail.message;
    const groupIdObj = { "_serialized": e.detail.group_id };

    try {
        await window.ProSender.sendMessage(groupIdObj, message);
        window.postMessage({
            type: "send_message_to_group",
            payload: {
                group_id: groupId,
                is_message_sent: "YES",
                comments: ""
            }
        }, "*");
    } catch (error) {
        console.error(error);
        window.postMessage({
            type: "send_message_to_group_error",
            payload: {
                chat_id: groupId,
                error: error,
                is_message_sent: "NO",
                comments: "Error while sending the message to group"
            }
        }, "*");
    }
});

window.addEventListener('ProSender::send-attachments-to-group', async function (e) {
    const attachments = e.detail.attachments;
    const caption = e.detail.caption;
    const groupId = e.detail.groupId;
    const waitTillSend = e.detail.waitTillSend;
    const fileName = e.detail.name;
    const quick = e.detail.quick;
    const normalizedGroupId = normalizeChatId(groupId) || (typeof groupId === 'string' && groupId.includes("@g.us") ? groupId : (groupId || "").replace(/[^\d-]/g, "") + "@g.us");

    try {
        if (quick) {
            let fileData = attachments;
            if (typeof fileData === 'string') {
                try { fileData = fileData.startsWith('"') ? JSON.parse(fileData) : fileData; } catch (e) { /* já é data URL */ }
            }
            const fileBlob = await window.ProSender.base64toFile(fileData, fileName || "file");
            await window.ProSender.sendAttachment(fileBlob, normalizedGroupId, caption || "", false);
            window.postMessage({
                type: "send_attachments_to_group",
                payload: { group_id: normalizedGroupId, is_attachments_sent: "YES", comments: "" }
            }, "*");
        } else {
            for (let index = 0; index < attachments.length; index++) {
                const file = attachments[index];
                let fileData = file.data;
                if (typeof fileData === 'string') {
                    try { fileData = fileData.startsWith('"') ? JSON.parse(fileData) : fileData; } catch (e) { /* já é data URL */ }
                }
                const fileBlob = await window.ProSender.base64toFile(fileData, file.name || "file");
                const currCaption = Array.isArray(caption) ? caption[index] : caption;
                await window.ProSender.sendAttachment(fileBlob, normalizedGroupId, currCaption || "", waitTillSend);
            }
            window.postMessage({
                type: "send_attachments_to_group",
                payload: { group_id: normalizedGroupId, is_attachments_sent: "YES", comments: "" }
            }, "*");
        }
    } catch (error) {
        console.error(error);
        window.postMessage({
            type: "send_attachments_to_group_error",
            payload: {
                group_id: normalizedGroupId,
                error: error,
                is_attachments_sent: "NO",
                comments: "Error while sending the attachments to group"
            }
        }, "*");
    }
});

window.addEventListener('ProSender::export-group', function (e) {
    const groupId = e.detail.groupId;

    try {
        let groupName = ProSender.getGroupName(groupId);
        let contacts = ProSender.getGroupContacts(groupId);
        let rows = [];

        contacts.forEach(contact => {
            rows.push([contact.number, contact.name]);
        })

        // rows.sort();
        rows.unshift(['Number', 'Name'])

        let csvContent = "data:text/csv;charset=utf-8," + rows.map(row => row.join(",")).join("\n");
        let data = encodeURI(csvContent);
        let link = document.createElement("a");

        link.setAttribute("href", data);
        link.setAttribute("download", groupName + ".csv");
        document.body.appendChild(link);
        link.click()
        document.body.removeChild(link);
    } catch (error) {
        window.postMessage({ type: "export_group_error", payload: { group_id: groupId, error: error } }, "*");
    }
});

window.addEventListener('ProSender::export-unsaved-contacts', function (e) {
    let type = e.detail.type;

    try {
        let rows = [];
        let contacts = ProSender.getMyUnsavedContacts();

        let numContacts = (type == 'Advance') ? contacts.length : 10;
        for (let i = 0; i < numContacts; i++) {
            if (contacts[i].number) {
                let correctNumber = "+" + contacts[i].number;
                let whatsappName = contacts[i].name;
                rows.push([correctNumber, whatsappName]);
            }
        }

        rows.unshift(['Numbers', 'Name']);
        if (type == 'Expired') {
            for (let i = 0; i < 3; i++)
                rows.push([]);
            rows.push(['To download all contacts please buy Advance Premium']);
        }

        let csvContent = rows.map(row => row.join(",")).join("\n");
        let blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });

        let link = document.createElement("a");
        link.setAttribute("href", URL.createObjectURL(blob));
        link.setAttribute("download", "Advanced_All_Unsaved_Chats_Export.csv");

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    } catch (error) {
        window.postMessage({ type: "export_unsaved_contacts_error", payload: { type: type, error: error } }, "*");
    }
});

const getAllGroups = function () {
    try {
        let groups = window.ProSender.getAllGroups();

        let allGroups = groups.map(group => ({
            id: group.id,
            name: group.name,
        }));

        window.postMessage({ type: "get_all_groups", payload: allGroups }, "*");
        return allGroups;
    } catch (error) {
        window.postMessage({ type: "get_all_groups_error", payload: { error: error } }, "*");
        return [];
    }
}

window.addEventListener('ProSender::get-all-groups', getAllGroups);

const getAllContacts = function () {
    try {
        let recentContacts = window.ProSender.getRecentChats();
        let contacts = window.ProSender.getAllContacts();

        const recentContactIds = new Set(recentContacts.map(contact => contact.id._serialized));
        const remainingContacts = contacts.filter(contact => !recentContactIds.has(contact.id._serialized));
        remainingContacts.sort((a, b) => {
            const nameA = a.name || "";
            const nameB = b.name || "";
            return nameA.localeCompare(nameB);
        });

        const uniqueContactIds = new Set();
        const combinedContacts = [...recentContacts, ...remainingContacts].filter(contact => {
            if (uniqueContactIds.has(contact.id._serialized)) {
                return false;
            }
            uniqueContactIds.add(contact.id._serialized);
            return true;
        });

        const allContacts = combinedContacts.map(contact => ({
            id: contact.id,
            name: contact.name
        }));

        window.postMessage({ type: "get_all_contacts", payload: allContacts }, "*");
        return allContacts;
    } catch (error) {
        window.postMessage({ type: "get_all_contacts_error", payload: { error: error } }, "*");
        return [];
    }
}

window.addEventListener('ProSender::get-all-contacts', getAllContacts);

const getInitStoreType = function () {
    let InitType = window?.Store?.InitType;
    window.postMessage({ type: "get_init_store_type", payload: InitType }, "*");
    return InitType;
}

const getWhatsappVersion = function () {
    let whatsappVersion = (window?.Debug?.VERSION ? window.Debug.VERSION : 'Not Found');
    window.postMessage({ type: "get_whatsapp_version", payload: whatsappVersion }, "*");
    return whatsappVersion;
}

// Start Init Main
reloadInitMain(true);

// ======= Sender CODE STARTS =====
// Event Listeners and Sender Functions