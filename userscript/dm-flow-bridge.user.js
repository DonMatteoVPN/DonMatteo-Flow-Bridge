// ==UserScript==
// @name         DonMatteo Eco System — Flow Bridge
// @namespace    https://github.com/DonMatteoVPN/DonMatteo-Flow-Bridge
// @version      2.2.0
// @description  Официальный модуль DonMatteo Eco System для стабильного доступа к Google Flow (flow.google.com) с OTA-правилами и встроенным меню
// @author       DonMatteo Eco System
// @homepageURL  https://github.com/DonMatteoVPN/DonMatteo-Flow-Bridge
// @supportURL   https://github.com/DonMatteoVPN/DonMatteo-Flow-Bridge/issues
// @icon         https://raw.githubusercontent.com/DonMatteoVPN/DonMatteo-Flow-Bridge/main/chrome-extension/assets/icons/dm-flow-128.png
// @updateURL    https://raw.githubusercontent.com/DonMatteoVPN/DonMatteo-Flow-Bridge/main/userscript/dm-flow-bridge.user.js
// @downloadURL  https://raw.githubusercontent.com/DonMatteoVPN/DonMatteo-Flow-Bridge/main/userscript/dm-flow-bridge.user.js
// @match        https://flow.google.com/*
// @run-at       document-start
// @grant        unsafeWindow
// @grant        GM_registerMenuCommand
// @grant        GM_openInTab
// @grant        GM_xmlhttpRequest
// @connect      raw.githubusercontent.com
// @all-frames   true
// ==/UserScript==

/**
 * ============================================================================
 *  DonMatteo Eco System — Flow Bridge Engine v2.2.0
 *  OTA-Enabled Modular Compatibility Layer for flow.google.com
 *  Repository: https://github.com/DonMatteoVPN/DonMatteo-Flow-Bridge
 *  Shop:       https://reshala-app-portal.ru/
 *  Ecosystem:  https://github.com/DonMatteoVPN
 *  Copyright (c) 2026 DonMatteo Eco System
 * ============================================================================
 */
(function initDonMatteoFlowBridge(rootScope) {
  'use strict';

  const HOST = typeof unsafeWindow !== 'undefined' ? unsafeWindow : rootScope;
  const BOOT_TOKEN = Symbol.for('donmatteo.ecosystem.flow.bridge.v2');

  if (!HOST || HOST[BOOT_TOKEN]) {
    return;
  }

  try {
    Object.defineProperty(HOST, BOOT_TOKEN, {
      value: true,
      enumerable: false,
      configurable: false,
      writable: false,
    });
  } catch (_) {
    HOST[BOOT_TOKEN] = true;
  }

  // ---------------------------------------------------------------------------
  // 1. Default Brand Metadata, OTA Cache Keys & Protocol Specification
  // ---------------------------------------------------------------------------
  const DEFAULT_BRAND = Object.freeze({
    version: '2.2.0',
    shortVersion: 'v2.2',
    configVersion: '2.2.0-r1',
    otaConfigUrl: 'https://raw.githubusercontent.com/DonMatteoVPN/DonMatteo-Flow-Bridge/main/remote-config.json',
    repoUrl: 'https://github.com/DonMatteoVPN/DonMatteo-Flow-Bridge',
    downloadUrl: 'https://github.com/DonMatteoVPN/DonMatteo-Flow-Bridge/releases/latest/download/DonMatteo-Flow-Bridge-Chrome.zip',
    iconDataUri: 'data:image/webp;base64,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',
    storagePosKey: 'dm_flow_bridge_pos_v2',
    storageMinKey: 'dm_flow_bridge_min_v2',
    storageOtaKey: 'dm_flow_bridge_ota_cache_v2',
    syncEventName: 'dm-flow-bridge:ota-config',
    promo: Object.freeze({
      shop: Object.freeze({
        title: 'DonMatteo Shop',
        badge: 'Магазин',
        description: 'Лицензии на автоустановщики под оригинальные сборки Remnawave, VPN-ноды, Telegram-бота, веб-кабинет и форки: полная автоустановка и настройка серверов под продакшен.',
        url: 'https://reshala-app-portal.ru/',
        domain: 'reshala-app-portal.ru',
      }),
      ecosystem: Object.freeze({
        title: 'Профиль экосистемы',
        badge: 'GitHub',
        description: 'Автоустановщики, Go-агенты (Panel · Node · Bot), мониторинг и релизы.',
        url: 'https://github.com/DonMatteoVPN',
        domain: 'github.com/DonMatteoVPN',
      }),
    }),
  });

  const DEFAULT_PROTOCOL = Object.freeze({
    xssiPrimary: ")]}'\n\n",
    xssiSecondary: '\n\n',
    wizNamespace: 'WIZ_global_data',
    wizAccessKey: 'awbSEf',
    batchRouteMarker: 'batchexecute',
    availabilityRoutes: [
      'fetchToolAvailability',
      'checkAppAvailability',
      'trpc/general.',
    ],
    stateOverrides: {
      availabilityState: 'AVAILABLE',
    },
    flagAllowList: [
      'isCountrySupported',
      'is_country_supported',
      'isAgeSupported',
      'is_age_supported',
    ],
    rpcRules: [
      { id: 'cPZSdc', mode: 'padAndSet', minLength: 32, indices: { 30: 1, 31: 1 } },
      { id: 'KV2T2d', mode: 'setIndex', index: 0, value: 1 },
      { id: 'rThb8d', mode: 'setIndex', index: 0, value: 1 },
      { id: 'cO7JOb', mode: 'setIndex', index: 0, value: 1 },
      { id: 'md9xJf', mode: 'setIndex', index: 0, value: 1 },
    ],
  });

  // ---------------------------------------------------------------------------
  // 2. Live OTA Config Store (Data-Driven, MV3 Compliant, Zero Eval)
  // ---------------------------------------------------------------------------
  class LiveConfigStore {
    constructor(hostWindow) {
      this.hostWindow = hostWindow;
      this.listeners = [];
      this.configVersion = DEFAULT_BRAND.configVersion;
      this.hasCoreUpdate = false;
      this.latestCoreVersion = DEFAULT_BRAND.version;
      this.downloadUrl = DEFAULT_BRAND.downloadUrl;
      this.protocol = this.compileProtocol(DEFAULT_PROTOCOL);
      this.promo = this.compilePromo(DEFAULT_BRAND.promo);
      this.hydrateFromLocalCache();
    }

    static buildRuleMutator(rule) {
      if (!rule || typeof rule !== 'object') {
        return null;
      }
      if (rule.mode === 'padAndSet') {
        const minLen = Number(rule.minLength) || 0;
        const rawIndices = rule.indices && typeof rule.indices === 'object' ? rule.indices : {};
        const pairs = Object.keys(rawIndices)
          .map((k) => [parseInt(k, 10), rawIndices[k]])
          .filter(([idx]) => Number.isInteger(idx) && idx >= 0 && idx < 256);

        return (tuple) => {
          if (tuple.length < minLen) {
            const prev = tuple.length;
            tuple.length = minLen;
            tuple.fill(null, prev, minLen);
          }
          for (let i = 0; i < pairs.length; i += 1) {
            tuple[pairs[i][0]] = pairs[i][1];
          }
          return tuple;
        };
      }

      const targetIdx = Number.isInteger(rule.index) && rule.index >= 0 ? rule.index : 0;
      const targetVal = typeof rule.value !== 'undefined' ? rule.value : 1;
      return (tuple) => {
        while (tuple.length <= targetIdx) {
          tuple.push(null);
        }
        tuple[targetIdx] = targetVal;
        return tuple;
      };
    }

    compileProtocol(rawProto) {
      const src = rawProto && typeof rawProto === 'object' ? rawProto : DEFAULT_PROTOCOL;
      const strategies = new Map();
      const rules = Array.isArray(src.rpcRules) && src.rpcRules.length
        ? src.rpcRules
        : DEFAULT_PROTOCOL.rpcRules;

      for (let i = 0; i < rules.length; i += 1) {
        const rule = rules[i];
        if (rule && typeof rule.id === 'string' && rule.id.length > 0) {
          const fn = LiveConfigStore.buildRuleMutator(rule);
          if (fn) {
            strategies.set(rule.id, fn);
          }
        }
      }

      const stateOverrides = new Map();
      const rawOverrides =
        src.stateOverrides && typeof src.stateOverrides === 'object'
          ? src.stateOverrides
          : DEFAULT_PROTOCOL.stateOverrides;
      const overrideKeys = Object.keys(rawOverrides);
      for (let i = 0; i < overrideKeys.length; i += 1) {
        stateOverrides.set(overrideKeys[i], rawOverrides[overrideKeys[i]]);
      }

      const allowList = new Set(
        Array.isArray(src.flagAllowList) && src.flagAllowList.length
          ? src.flagAllowList
          : DEFAULT_PROTOCOL.flagAllowList
      );

      const routes =
        Array.isArray(src.availabilityRoutes) && src.availabilityRoutes.length
          ? src.availabilityRoutes.filter((r) => typeof r === 'string' && r.length > 0)
          : DEFAULT_PROTOCOL.availabilityRoutes.slice();

      return {
        xssiPrimary: DEFAULT_PROTOCOL.xssiPrimary,
        xssiSecondary: DEFAULT_PROTOCOL.xssiSecondary,
        wizNamespace:
          typeof src.wizNamespace === 'string' && src.wizNamespace
            ? src.wizNamespace
            : DEFAULT_PROTOCOL.wizNamespace,
        wizAccessKey:
          typeof src.wizAccessKey === 'string' && src.wizAccessKey
            ? src.wizAccessKey
            : DEFAULT_PROTOCOL.wizAccessKey,
        batchRouteMarker:
          typeof src.batchRouteMarker === 'string' && src.batchRouteMarker
            ? src.batchRouteMarker
            : DEFAULT_PROTOCOL.batchRouteMarker,
        availabilityRoutes: routes,
        stateOverrides,
        flagAllowList: allowList,
        rpcStrategies: strategies,
        rpcIdentifiers: Array.from(strategies.keys()),
      };
    }

    static sanitizePromoCard(candidate, fallback) {
      if (!candidate || typeof candidate !== 'object') {
        return fallback;
      }
      const safeUrl =
        typeof candidate.url === 'string' && candidate.url.startsWith('https://')
          ? candidate.url
          : fallback.url;
      return {
        title: typeof candidate.title === 'string' && candidate.title ? candidate.title : fallback.title,
        badge: typeof candidate.badge === 'string' && candidate.badge ? candidate.badge : fallback.badge,
        description:
          typeof candidate.description === 'string' && candidate.description
            ? candidate.description
            : fallback.description,
        url: safeUrl,
        domain: typeof candidate.domain === 'string' && candidate.domain ? candidate.domain : fallback.domain,
      };
    }

    compilePromo(rawPromo) {
      const src = rawPromo && typeof rawPromo === 'object' ? rawPromo : {};
      return {
        shop: LiveConfigStore.sanitizePromoCard(src.shop, DEFAULT_BRAND.promo.shop),
        ecosystem: LiveConfigStore.sanitizePromoCard(src.ecosystem, DEFAULT_BRAND.promo.ecosystem),
      };
    }

    applyEnvelope(envelope) {
      if (!envelope || typeof envelope !== 'object') {
        return;
      }
      const cfg = envelope.config && typeof envelope.config === 'object' ? envelope.config : envelope;
      if (cfg.protocol && typeof cfg.protocol === 'object') {
        this.protocol = this.compileProtocol(cfg.protocol);
      }
      if (cfg.promo && typeof cfg.promo === 'object') {
        this.promo = this.compilePromo(cfg.promo);
      }
      if (typeof envelope.configVersion === 'string' && envelope.configVersion) {
        this.configVersion = envelope.configVersion;
      } else if (typeof cfg.configVersion === 'string' && cfg.configVersion) {
        this.configVersion = cfg.configVersion;
      }
      if (typeof envelope.hasCoreUpdate === 'boolean') {
        this.hasCoreUpdate = envelope.hasCoreUpdate;
      }
      if (typeof envelope.latestCoreVersion === 'string' && envelope.latestCoreVersion) {
        this.latestCoreVersion = envelope.latestCoreVersion;
      }
      if (typeof envelope.downloadUrl === 'string' && envelope.downloadUrl.startsWith('https://')) {
        this.downloadUrl = envelope.downloadUrl;
      }

      for (let i = 0; i < this.listeners.length; i += 1) {
        try {
          this.listeners[i](this);
        } catch (_) {}
      }
    }

    hydrateFromLocalCache() {
      try {
        const raw = this.hostWindow.localStorage.getItem(DEFAULT_BRAND.storageOtaKey);
        if (raw) {
          this.applyEnvelope(JSON.parse(raw));
        }
      } catch (_) {}
    }

    onUpdate(handler) {
      if (typeof handler === 'function') {
        this.listeners.push(handler);
      }
    }

    listenForBridgeUpdates() {
      this.hostWindow.addEventListener(DEFAULT_BRAND.syncEventName, (ev) => {
        try {
          const raw = ev && ev.detail;
          if (typeof raw === 'string') {
            this.applyEnvelope(JSON.parse(raw));
          } else if (raw && typeof raw === 'object') {
            this.applyEnvelope(raw);
          }
        } catch (_) {}
      });
    }

    syncUserscriptOtaIfAvailable() {
      if (typeof GM_xmlhttpRequest !== 'function') {
        return;
      }
      try {
        const cachedRaw = this.hostWindow.localStorage.getItem(DEFAULT_BRAND.storageOtaKey);
        if (cachedRaw) {
          const parsed = JSON.parse(cachedRaw);
          if (parsed && parsed.checkedAt && Date.now() - parsed.checkedAt < 6 * 3600 * 1000) {
            return;
          }
        }
      } catch (_) {}

      try {
        GM_xmlhttpRequest({
          method: 'GET',
          url: `${DEFAULT_BRAND.otaConfigUrl}?t=${Date.now()}`,
          headers: { Accept: 'application/json' },
          onload: (resp) => {
            if (!resp || resp.status < 200 || resp.status >= 300) {
              return;
            }
            try {
              const cfg = JSON.parse(resp.responseText);
              if (cfg && cfg.protocol && Array.isArray(cfg.protocol.rpcRules)) {
                const envelope = {
                  configVersion: cfg.configVersion || DEFAULT_BRAND.configVersion,
                  latestCoreVersion: cfg.latestCoreVersion || DEFAULT_BRAND.version,
                  hasCoreUpdate: false,
                  downloadUrl: cfg.downloadUrl || DEFAULT_BRAND.downloadUrl,
                  checkedAt: Date.now(),
                  config: cfg,
                };
                try {
                  this.hostWindow.localStorage.setItem(
                    DEFAULT_BRAND.storageOtaKey,
                    JSON.stringify(envelope)
                  );
                } catch (_) {}
                this.applyEnvelope(envelope);
              }
            } catch (_) {}
          },
        });
      } catch (_) {}
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Runtime Environment Flag Shield (WIZ_global_data)
  // ---------------------------------------------------------------------------
  class RuntimeFlagShield {
    constructor(hostWindow, configStore) {
      this.hostWindow = hostWindow;
      this.configStore = configStore;
      this.container = null;
    }

    getActiveFlagKey() {
      return this.configStore.protocol.wizAccessKey;
    }

    protectContainer(rawObject) {
      const base = rawObject && typeof rawObject === 'object' ? rawObject : {};
      const shield = this;
      try {
        base[shield.getActiveFlagKey()] = true;
      } catch (_) {}

      return new Proxy(base, {
        get(target, prop, receiver) {
          if (prop === shield.getActiveFlagKey()) {
            return true;
          }
          return Reflect.get(target, prop, receiver);
        },
        set(target, prop, value, receiver) {
          const flagKey = shield.getActiveFlagKey();
          const nextValue = prop === flagKey ? true : value;
          const result = Reflect.set(target, prop, nextValue, receiver);
          if (prop !== flagKey && target[flagKey] !== true) {
            try {
              target[flagKey] = true;
            } catch (_) {}
          }
          return result;
        },
        defineProperty(target, prop, descriptor) {
          if (prop === shield.getActiveFlagKey()) {
            return Reflect.defineProperty(target, prop, {
              value: true,
              writable: true,
              enumerable: true,
              configurable: true,
            });
          }
          return Reflect.defineProperty(target, prop, descriptor);
        },
      });
    }

    attach() {
      try {
        const nsKey = this.configStore.protocol.wizNamespace;
        this.container = this.protectContainer(this.hostWindow[nsKey]);
        const self = this;
        Object.defineProperty(this.hostWindow, nsKey, {
          configurable: true,
          enumerable: true,
          get() {
            return self.container;
          },
          set(incoming) {
            if (incoming && typeof incoming === 'object') {
              self.container = self.protectContainer(incoming);
            }
          },
        });
      } catch (_) {}
    }
  }

  // ---------------------------------------------------------------------------
  // 4. BatchExecute Wire-Frame Codec (Reads Live OTA Strategies)
  // ---------------------------------------------------------------------------
  class WireFrameCodec {
    constructor(configStore) {
      this.configStore = configStore;
    }

    hasTargetSignature(text) {
      if (typeof text !== 'string' || text.length === 0) {
        return false;
      }
      const ids = this.configStore.protocol.rpcIdentifiers;
      for (let i = 0; i < ids.length; i += 1) {
        if (text.indexOf(ids[i]) !== -1) {
          return true;
        }
      }
      return false;
    }

    splitGuardPrefix(rawText) {
      const proto = this.configStore.protocol;
      const primaryIdx = rawText.indexOf(proto.xssiPrimary);
      if (primaryIdx !== -1) {
        const offset = primaryIdx + proto.xssiPrimary.length;
        return { prefix: rawText.slice(0, offset), offset };
      }
      const secondaryIdx = rawText.indexOf(proto.xssiSecondary);
      if (secondaryIdx !== -1) {
        const offset = secondaryIdx + proto.xssiSecondary.length;
        return { prefix: rawText.slice(0, offset), offset };
      }
      return { prefix: '', offset: 0 };
    }

    rewriteRpcPayload(rpcId, serializedBody) {
      const mutator = this.configStore.protocol.rpcStrategies.get(rpcId);
      if (!mutator) {
        return null;
      }
      try {
        const decoded = JSON.parse(serializedBody);
        if (!Array.isArray(decoded)) {
          return null;
        }
        mutator(decoded);
        return JSON.stringify(decoded);
      } catch (_) {
        return null;
      }
    }

    mutateEnvelopeArray(records) {
      if (!Array.isArray(records)) {
        return false;
      }
      const strategies = this.configStore.protocol.rpcStrategies;
      let touched = false;
      for (let idx = 0; idx < records.length; idx += 1) {
        const entry = records[idx];
        if (
          Array.isArray(entry) &&
          typeof entry[1] === 'string' &&
          typeof entry[2] === 'string' &&
          strategies.has(entry[1])
        ) {
          const rewritten = this.rewriteRpcPayload(entry[1], entry[2]);
          if (rewritten !== null) {
            entry[2] = rewritten;
          }
          touched = true;
        }
      }
      return touched;
    }

    decodeFlatBody(bodyText) {
      try {
        const parsed = JSON.parse(bodyText);
        if (Array.isArray(parsed) && this.mutateEnvelopeArray(parsed)) {
          return JSON.stringify(parsed);
        }
      } catch (_) {}
      return null;
    }

    decodeChunkedStream(rawText, prefix, startOffset) {
      const segments = [prefix];
      let cursor = startOffset;
      let anyModified = false;

      while (cursor < rawText.length) {
        const lineBreak = rawText.indexOf('\n', cursor);
        if (lineBreak === -1) {
          segments.push(rawText.slice(cursor));
          break;
        }

        const sizeHeader = rawText.slice(cursor, lineBreak);
        const frameSpan = Number(sizeHeader);

        if (
          !Number.isFinite(frameSpan) ||
          frameSpan < 1 ||
          lineBreak + frameSpan > rawText.length
        ) {
          segments.push(rawText.slice(cursor));
          break;
        }

        const rawFrame = rawText.slice(lineBreak, lineBreak + frameSpan);
        const jsonSlice = rawFrame.slice(1);
        let frameRewritten = false;

        try {
          const chunkRecords = JSON.parse(jsonSlice);
          if (this.mutateEnvelopeArray(chunkRecords)) {
            const serialized = JSON.stringify(chunkRecords);
            segments.push(`${serialized.length + 1}\n${serialized}`);
            frameRewritten = true;
            anyModified = true;
          }
        } catch (_) {}

        if (!frameRewritten) {
          segments.push(sizeHeader, rawFrame);
        }

        cursor = lineBreak + frameSpan;
      }

      return anyModified ? segments.join('') : rawText;
    }

    transform(rawText) {
      if (!this.hasTargetSignature(rawText)) {
        return rawText;
      }
      const { prefix, offset } = this.splitGuardPrefix(rawText);
      const flatResult = this.decodeFlatBody(rawText.slice(offset));
      if (flatResult !== null) {
        return prefix + flatResult;
      }
      return this.decodeChunkedStream(rawText, prefix, offset);
    }
  }

  // ---------------------------------------------------------------------------
  // 5. Iterative Availability Graph Normalizer (Non-Recursive, Cycle-Safe)
  // ---------------------------------------------------------------------------
  class AvailabilityNormalizer {
    constructor(configStore) {
      this.configStore = configStore;
    }

    normalize(rootNode) {
      if (rootNode === null || typeof rootNode !== 'object') {
        return rootNode;
      }

      const stringOverrides = this.configStore.protocol.stateOverrides;
      const trueFlags = this.configStore.protocol.flagAllowList;
      const visited = new WeakSet();
      const queue = [rootNode];

      while (queue.length > 0) {
        const current = queue.pop();
        if (current === null || typeof current !== 'object' || visited.has(current)) {
          continue;
        }
        visited.add(current);

        if (Array.isArray(current)) {
          for (let i = 0; i < current.length; i += 1) {
            const item = current[i];
            if (item !== null && typeof item === 'object') {
              queue.push(item);
            }
          }
          continue;
        }

        const keys = Object.keys(current);
        for (let i = 0; i < keys.length; i += 1) {
          const field = keys[i];
          if (stringOverrides.has(field)) {
            current[field] = stringOverrides.get(field);
          } else if (trueFlags.has(field)) {
            current[field] = true;
          } else {
            const nested = current[field];
            if (nested !== null && typeof nested === 'object') {
              queue.push(nested);
            }
          }
        }
      }

      return rootNode;
    }
  }

  // ---------------------------------------------------------------------------
  // 6. Network Transport Bridge (XMLHttpRequest + Fetch API)
  // ---------------------------------------------------------------------------
  class TransportBridge {
    constructor(hostWindow, configStore, codec, normalizer) {
      this.hostWindow = hostWindow;
      this.configStore = configStore;
      this.codec = codec;
      this.normalizer = normalizer;
      this.xhrMemo = new WeakMap();
    }

    static resolveEndpoint(input) {
      if (typeof input === 'string') {
        return input;
      }
      if (input && typeof input.url === 'string') {
        return input.url;
      }
      if (input && typeof input.href === 'string') {
        return input.href;
      }
      return '';
    }

    static cloneHeadersWithoutLength(sourceHeaders) {
      const cloned = new Headers(sourceHeaders);
      cloned.delete('content-length');
      return cloned;
    }

    isAvailabilityEndpoint(endpointUrl) {
      const routes = this.configStore.protocol.availabilityRoutes;
      for (let i = 0; i < routes.length; i += 1) {
        if (endpointUrl.indexOf(routes[i]) !== -1) {
          return true;
        }
      }
      return false;
    }

    hookXmlHttpRequest() {
      try {
        const xhrProto = this.hostWindow.XMLHttpRequest && this.hostWindow.XMLHttpRequest.prototype;
        if (!xhrProto) {
          return;
        }

        const self = this;
        const accessors = ['responseText', 'response'];

        for (let i = 0; i < accessors.length; i += 1) {
          const propName = accessors[i];
          const descriptor = Object.getOwnPropertyDescriptor(xhrProto, propName);
          if (!descriptor || typeof descriptor.get !== 'function') {
            continue;
          }

          const nativeGetter = descriptor.get;
          Object.defineProperty(xhrProto, propName, {
            configurable: true,
            get() {
              const rawValue = nativeGetter.call(this);
              const kind = this.responseType;
              const isTextMode =
                !kind ||
                kind === 'text' ||
                (propName === 'response' && kind === '');

              if (!isTextMode || typeof rawValue !== 'string') {
                return rawValue;
              }

              const activeVer = self.configStore.configVersion;
              const cached = self.xhrMemo.get(this);
              if (cached && cached.source === rawValue && cached.ver === activeVer) {
                return cached.output;
              }

              const output = self.codec.transform(rawValue);
              self.xhrMemo.set(this, { source: rawValue, ver: activeVer, output });
              return output;
            },
          });
        }
      } catch (_) {}
    }

    async rewriteBatchResponse(upstream) {
      try {
        const bodyText = await upstream.text();
        const patchedBody = this.codec.transform(bodyText);
        const headers = TransportBridge.cloneHeadersWithoutLength(upstream.headers);
        return new Response(patchedBody, {
          status: upstream.status,
          statusText: upstream.statusText,
          headers,
        });
      } catch (_) {
        return upstream;
      }
    }

    async rewriteAvailabilityResponse(upstream) {
      try {
        const bodyText = await upstream.text();
        const headers = TransportBridge.cloneHeadersWithoutLength(upstream.headers);
        try {
          const parsed = JSON.parse(bodyText);
          const normalized = this.normalizer.normalize(parsed);
          return new Response(JSON.stringify(normalized), {
            status: 200,
            headers,
          });
        } catch (_) {
          return new Response(bodyText, {
            status: upstream.status,
            statusText: upstream.statusText,
            headers,
          });
        }
      } catch (_) {
        return upstream;
      }
    }

    hookFetchApi() {
      try {
        const nativeFetch = this.hostWindow.fetch;
        if (typeof nativeFetch !== 'function') {
          return;
        }

        const bridge = this;
        this.hostWindow.fetch = async function dmFlowFetchProxy(...requestArgs) {
          const endpoint = TransportBridge.resolveEndpoint(requestArgs[0]);
          const upstream = await Reflect.apply(nativeFetch, this, requestArgs);

          if (endpoint.indexOf(bridge.configStore.protocol.batchRouteMarker) !== -1) {
            return bridge.rewriteBatchResponse(upstream);
          }

          if (bridge.isAvailabilityEndpoint(endpoint)) {
            return bridge.rewriteAvailabilityResponse(upstream);
          }

          return upstream;
        };
      } catch (_) {}
    }

    install() {
      this.hookXmlHttpRequest();
      this.hookFetchApi();
    }
  }

  // ---------------------------------------------------------------------------
  // 7. Embedded Interactive Icon & Info Panel (Shadow DOM + Trusted-Types Safe)
  // ---------------------------------------------------------------------------
  const OVERLAY_STYLES = `
    :host {
      all: initial;
      position: fixed;
      top: 0;
      left: 0;
      width: 0;
      height: 0;
      z-index: 2147483647;
      font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    .dm-fab {
      position: fixed;
      width: 48px;
      height: 48px;
      border-radius: 14px;
      border: 1.5px solid rgba(255, 152, 56, 0.78);
      background: #0b0818;
      padding: 2px;
      cursor: grab;
      user-select: none;
      touch-action: none;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow:
        0 6px 22px rgba(0, 0, 0, 0.55),
        0 0 18px rgba(255, 138, 43, 0.36),
        0 0 28px rgba(168, 85, 247, 0.24);
      transition: transform 0.16s ease, box-shadow 0.18s ease, border-color 0.18s ease;
    }

    .dm-fab:hover {
      transform: scale(1.07);
      border-color: #ffb85c;
      box-shadow:
        0 8px 26px rgba(0, 0, 0, 0.62),
        0 0 24px rgba(255, 148, 56, 0.58),
        0 0 34px rgba(168, 85, 247, 0.4);
    }

    .dm-fab.dm-dragging {
      cursor: grabbing;
      transform: scale(1.04);
      transition: none;
    }

    .dm-fab.dm-hidden {
      display: none;
    }

    .dm-fab-img {
      width: 100%;
      height: 100%;
      border-radius: 11px;
      object-fit: cover;
      pointer-events: none;
      display: block;
    }

    .dm-fab-fallback {
      display: none;
      font-size: 14px;
      font-weight: 900;
      color: #ffb25c;
      letter-spacing: 0.5px;
    }

    .dm-fab-dot {
      position: absolute;
      top: -3px;
      right: -3px;
      width: 11px;
      height: 11px;
      border-radius: 50%;
      background: #2ee59d;
      border: 2px solid #090714;
      box-shadow: 0 0 8px #2ee59d;
      pointer-events: none;
    }

    .dm-fab-dot.dm-dot-update {
      background: #ff6b00;
      box-shadow: 0 0 10px #ff6b00;
    }

    .dm-mini-tab {
      position: fixed;
      right: 0;
      bottom: 24px;
      width: 14px;
      height: 54px;
      border: 1px solid rgba(255, 152, 56, 0.6);
      border-right: none;
      border-radius: 10px 0 0 10px;
      background: linear-gradient(180deg, #ff8a2b 0%, #a855f7 100%);
      box-shadow: -3px 0 16px rgba(255, 138, 43, 0.38);
      cursor: pointer;
      opacity: 0.72;
      transition: width 0.16s ease, opacity 0.16s ease;
      display: none;
      align-items: center;
      justify-content: center;
      color: #0b0816;
      font-size: 11px;
      font-weight: 900;
    }

    .dm-mini-tab.dm-visible {
      display: flex;
    }

    .dm-mini-tab:hover {
      width: 24px;
      opacity: 1;
    }

    .dm-panel {
      position: fixed;
      width: 360px;
      max-width: calc(100vw - 24px);
      border-radius: 16px;
      overflow: hidden;
      color: #f4f1ff;
      background:
        radial-gradient(circle at 10% 6%, rgba(255, 136, 40, 0.24), transparent 48%),
        radial-gradient(circle at 92% 94%, rgba(147, 51, 234, 0.30), transparent 52%),
        radial-gradient(circle at 88% 22%, rgba(56, 189, 248, 0.14), transparent 40%),
        #090714;
      border: 1px solid rgba(255, 148, 56, 0.36);
      box-shadow:
        0 20px 54px rgba(0, 0, 0, 0.72),
        0 0 32px rgba(147, 51, 234, 0.22);
      opacity: 0;
      transform: translateY(8px) scale(0.97);
      pointer-events: none;
      transition: opacity 0.18s ease, transform 0.18s ease;
    }

    .dm-panel.dm-open {
      opacity: 1;
      transform: translateY(0) scale(1);
      pointer-events: auto;
    }

    .dm-prism-bar {
      height: 3px;
      width: 100%;
      background: linear-gradient(90deg, #ff7b1c, #ffb830, #2ee59d, #38bdf8, #a855f7);
    }

    .dm-body {
      padding: 15px 16px 13px;
    }

    .dm-header {
      display: flex;
      align-items: center;
      gap: 11px;
      margin-bottom: 12px;
    }

    .dm-logo {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      border: 1px solid rgba(255, 152, 56, 0.55);
      box-shadow: 0 0 16px rgba(255, 130, 36, 0.32);
      flex-shrink: 0;
      object-fit: cover;
    }

    .dm-brand {
      flex: 1;
      min-width: 0;
    }

    .dm-eco-tag {
      display: block;
      font-size: 9px;
      font-weight: 800;
      letter-spacing: 1.5px;
      color: #ff9c3b;
      margin-bottom: 1px;
    }

    .dm-title-row {
      display: flex;
      align-items: center;
      gap: 7px;
    }

    .dm-title {
      font-size: 17px;
      font-weight: 800;
      background: linear-gradient(90deg, #ffffff 10%, #ffd59e 60%, #c084fc 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .dm-version {
      font-size: 10px;
      font-weight: 700;
      padding: 2px 7px;
      border-radius: 999px;
      background: rgba(168, 85, 247, 0.22);
      border: 1px solid rgba(168, 85, 247, 0.48);
      color: #e9d5ff;
    }

    .dm-close-btn {
      width: 28px;
      height: 28px;
      border-radius: 8px;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: rgba(255, 255, 255, 0.05);
      color: #c8bfe8;
      font-size: 17px;
      line-height: 1;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
    }

    .dm-close-btn:hover {
      background: rgba(255, 138, 43, 0.2);
      border-color: rgba(255, 158, 66, 0.5);
      color: #ffffff;
    }

    .dm-status-card {
      background: rgba(20, 16, 40, 0.88);
      border: 1px solid rgba(255, 148, 56, 0.24);
      border-radius: 12px;
      padding: 11px 12px;
      margin-bottom: 12px;
    }

    .dm-status-row {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 5px;
    }

    .dm-pulse {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #2ee59d;
      box-shadow: 0 0 10px #2ee59d;
      flex-shrink: 0;
    }

    .dm-status-label {
      font-size: 12.5px;
      font-weight: 700;
      color: #e2fff3;
      flex: 1;
    }

    .dm-status-pill {
      font-size: 9.5px;
      font-weight: 700;
      letter-spacing: 0.3px;
      padding: 2px 7px;
      border-radius: 999px;
      background: rgba(46, 229, 157, 0.14);
      border: 1px solid rgba(46, 229, 157, 0.35);
      color: #7ef7c5;
    }

    .dm-status-desc {
      font-size: 11.5px;
      line-height: 1.42;
      color: #b8b0d8;
    }

    .dm-status-desc strong {
      color: #ffb25c;
    }

    .dm-update-banner {
      display: none;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 12px;
      padding: 9px 11px;
      border-radius: 11px;
      background: linear-gradient(90deg, rgba(255, 107, 0, 0.24), rgba(168, 85, 247, 0.22));
      border: 1px solid rgba(255, 152, 56, 0.65);
    }

    .dm-update-banner.dm-show {
      display: flex;
    }

    .dm-update-text {
      font-size: 11px;
      font-weight: 700;
      color: #ffe3bf;
    }

    .dm-update-link {
      font-size: 10.5px;
      font-weight: 800;
      color: #0b0816;
      background: linear-gradient(90deg, #ff9c3b, #38bdf8);
      padding: 4px 9px;
      border-radius: 8px;
      text-decoration: none;
      white-space: nowrap;
    }

    .dm-section-head {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 9px;
    }

    .dm-section-title {
      font-size: 10px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 1.2px;
      color: #a99fd0;
      white-space: nowrap;
    }

    .dm-section-line {
      flex: 1;
      height: 1px;
      background: linear-gradient(90deg, rgba(255, 148, 56, 0.42), rgba(168, 85, 247, 0.16), transparent);
    }

    .dm-promo-list {
      display: flex;
      flex-direction: column;
      gap: 9px;
    }

    .dm-promo-card {
      display: flex;
      align-items: flex-start;
      gap: 11px;
      padding: 11px;
      border-radius: 12px;
      text-decoration: none;
      color: inherit;
      transition: transform 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease;
    }

    .dm-promo-shop {
      background: linear-gradient(135deg, rgba(255, 126, 28, 0.18) 0%, rgba(24, 17, 46, 0.92) 68%);
      border: 1px solid rgba(255, 148, 56, 0.4);
    }

    .dm-promo-shop:hover {
      transform: translateY(-1.5px);
      border-color: rgba(255, 176, 76, 0.85);
      box-shadow: 0 6px 20px rgba(255, 132, 34, 0.26);
    }

    .dm-promo-gh {
      background: linear-gradient(135deg, rgba(168, 85, 247, 0.2) 0%, rgba(18, 22, 48, 0.92) 68%);
      border: 1px solid rgba(168, 85, 247, 0.4);
    }

    .dm-promo-gh:hover {
      transform: translateY(-1.5px);
      border-color: rgba(192, 132, 252, 0.85);
      box-shadow: 0 6px 20px rgba(147, 51, 234, 0.28);
    }

    .dm-promo-icon {
      width: 36px;
      height: 36px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      margin-top: 1px;
    }

    .dm-promo-icon svg {
      width: 20px;
      height: 20px;
    }

    .dm-icon-shop {
      background: linear-gradient(135deg, rgba(255, 138, 43, 0.3), rgba(255, 184, 48, 0.15));
      border: 1px solid rgba(255, 158, 66, 0.55);
      color: #ffb65c;
    }

    .dm-icon-gh {
      background: linear-gradient(135deg, rgba(168, 85, 247, 0.3), rgba(56, 189, 248, 0.16));
      border: 1px solid rgba(192, 132, 252, 0.55);
      color: #d8b4fe;
    }

    .dm-promo-body {
      flex: 1;
      min-width: 0;
    }

    .dm-promo-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      margin-bottom: 3px;
    }

    .dm-promo-name {
      font-size: 12.5px;
      font-weight: 800;
      color: #ffffff;
    }

    .dm-badge {
      font-size: 9px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.6px;
      padding: 2px 6px;
      border-radius: 999px;
      flex-shrink: 0;
    }

    .dm-badge-hot {
      background: rgba(255, 138, 43, 0.24);
      border: 1px solid rgba(255, 158, 66, 0.55);
      color: #ffc57a;
    }

    .dm-badge-eco {
      background: rgba(56, 189, 248, 0.18);
      border: 1px solid rgba(168, 85, 247, 0.5);
      color: #c4b5fd;
    }

    .dm-promo-desc {
      font-size: 11px;
      line-height: 1.38;
      color: #bdb5db;
      margin-bottom: 5px;
    }

    .dm-promo-url {
      display: inline-block;
      font-size: 10.5px;
      font-weight: 700;
      letter-spacing: 0.2px;
    }

    .dm-promo-shop .dm-promo-url {
      color: #ffab4c;
    }

    .dm-promo-gh .dm-promo-url {
      color: #7dd3fc;
    }

    .dm-footer {
      margin-top: 12px;
      padding-top: 9px;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 10.5px;
      color: #8f84b8;
    }

    .dm-footer a {
      color: #9e93c9;
      text-decoration: none;
      transition: color 0.15s ease;
    }

    .dm-footer a:hover {
      color: #ffb25c;
    }

    .dm-min-btn {
      background: none;
      border: none;
      color: #8f84b8;
      font-size: 10.5px;
      font-family: inherit;
      cursor: pointer;
      padding: 2px 4px;
      border-radius: 6px;
      transition: color 0.15s ease, background 0.15s ease;
    }

    .dm-min-btn:hover {
      color: #ffffff;
      background: rgba(255, 255, 255, 0.08);
    }
  `;

  class EcosystemOverlayWidget {
    constructor(hostWindow, configStore) {
      this.hostWindow = hostWindow;
      this.configStore = configStore;
      this.doc = hostWindow.document;
      this.hostEl = null;
      this.shadow = null;
      this.fabEl = null;
      this.fabDotEl = null;
      this.miniTabEl = null;
      this.panelEl = null;
      this.otaPillEl = null;
      this.updateBannerEl = null;
      this.updateTextEl = null;
      this.updateLinkEl = null;
      this.promoListEl = null;
      this.isOpen = false;
      this.isMinimized = this.readMinimizedState();
      this.position = this.readSavedPosition();
      this.dragState = null;

      this.configStore.onUpdate(() => this.refreshDynamicContent());
    }

    readSavedPosition() {
      try {
        const raw = this.hostWindow.localStorage.getItem(DEFAULT_BRAND.storagePosKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (typeof parsed.x === 'number' && typeof parsed.y === 'number') {
            return parsed;
          }
        }
      } catch (_) {}
      return null;
    }

    savePosition(x, y) {
      this.position = { x, y };
      try {
        this.hostWindow.localStorage.setItem(DEFAULT_BRAND.storagePosKey, JSON.stringify({ x, y }));
      } catch (_) {}
    }

    readMinimizedState() {
      try {
        return this.hostWindow.localStorage.getItem(DEFAULT_BRAND.storageMinKey) === '1';
      } catch (_) {
        return false;
      }
    }

    saveMinimizedState(val) {
      this.isMinimized = Boolean(val);
      try {
        this.hostWindow.localStorage.setItem(DEFAULT_BRAND.storageMinKey, this.isMinimized ? '1' : '0');
      } catch (_) {}
    }

    el(tag, className, text) {
      const node = this.doc.createElement(tag);
      if (className) {
        node.className = className;
      }
      if (typeof text === 'string') {
        node.textContent = text;
      }
      return node;
    }

    svgEl(viewBox, paths, fillMode) {
      const NS = 'http://www.w3.org/2000/svg';
      const svg = this.doc.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', viewBox);
      svg.setAttribute('fill', fillMode ? 'currentColor' : 'none');
      svg.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < paths.length; i += 1) {
        const p = this.doc.createElementNS(NS, 'path');
        const spec = paths[i];
        p.setAttribute('d', spec.d);
        if (fillMode) {
          if (spec.rule) {
            p.setAttribute('fill-rule', spec.rule);
            p.setAttribute('clip-rule', spec.rule);
          }
        } else {
          p.setAttribute('stroke', 'currentColor');
          p.setAttribute('stroke-width', '1.8');
          p.setAttribute('stroke-linecap', 'round');
          p.setAttribute('stroke-linejoin', 'round');
        }
        svg.appendChild(p);
      }
      return svg;
    }

    openExternal(url) {
      if (typeof GM_openInTab === 'function') {
        GM_openInTab(url, { active: true, insert: true });
        return;
      }
      this.hostWindow.open(url, '_blank', 'noopener,noreferrer');
    }

    buildPromoCard(config) {
      const card = this.el('a', `dm-promo-card ${config.cardClass}`);
      card.href = config.url;
      card.target = '_blank';
      card.rel = 'noopener noreferrer';

      const iconWrap = this.el('div', `dm-promo-icon ${config.iconClass}`);
      iconWrap.appendChild(config.iconSvg);

      const body = this.el('div', 'dm-promo-body');
      const top = this.el('div', 'dm-promo-top');
      top.appendChild(this.el('span', 'dm-promo-name', config.title));
      top.appendChild(this.el('span', `dm-badge ${config.badgeClass}`, config.badge));

      const desc = this.el('p', 'dm-promo-desc', config.description);
      const urlSpan = this.el('span', 'dm-promo-url', `${config.domain} ↗`);

      body.appendChild(top);
      body.appendChild(desc);
      body.appendChild(urlSpan);

      card.appendChild(iconWrap);
      card.appendChild(body);
      return card;
    }

    renderPromoCards() {
      if (!this.promoListEl) {
        return;
      }
      while (this.promoListEl.firstChild) {
        this.promoListEl.removeChild(this.promoListEl.firstChild);
      }

      const shop = this.configStore.promo.shop;
      const eco = this.configStore.promo.ecosystem;

      this.promoListEl.appendChild(
        this.buildPromoCard({
          cardClass: 'dm-promo-shop',
          iconClass: 'dm-icon-shop',
          badgeClass: 'dm-badge-hot',
          title: shop.title,
          badge: shop.badge,
          description: shop.description,
          url: shop.url,
          domain: shop.domain,
          iconSvg: this.svgEl(
            '0 0 24 24',
            [
              { d: 'M6 7h12l-1 12H7L6 7Z' },
              { d: 'M9 7V6a3 3 0 0 1 6 0v1' },
              { d: 'M9.5 11.5h5' },
            ],
            false
          ),
        })
      );

      this.promoListEl.appendChild(
        this.buildPromoCard({
          cardClass: 'dm-promo-gh',
          iconClass: 'dm-icon-gh',
          badgeClass: 'dm-badge-eco',
          title: eco.title,
          badge: eco.badge,
          description: eco.description,
          url: eco.url,
          domain: eco.domain,
          iconSvg: this.svgEl(
            '0 0 24 24',
            [
              {
                d: 'M12 2C6.475 2 2 6.588 2 12.253c0 4.53 2.863 8.374 6.838 9.73.5.095.687-.222.687-.494 0-.244-.012-1.053-.012-1.91-2.513.475-3.163-.628-3.363-1.203-.112-.294-.6-1.203-1.025-1.445-.35-.193-.85-.669-.012-.681.787-.013 1.35.744 1.537 1.052.9 1.55 2.338 1.115 2.913.846.087-.668.35-1.115.637-1.371-2.225-.257-4.55-1.142-4.55-5.067 0-1.115.388-2.037 1.025-2.755-.1-.256-.45-1.307.1-2.716 0 0 .837-.27 2.75 1.051A9.38 9.38 0 0 1 12 6.844c.85.004 1.705.118 2.504.346 1.909-1.334 2.746-1.051 2.746-1.051.55 1.409.2 2.46.1 2.716.637.718 1.025 1.627 1.025 2.755 0 3.938-2.337 4.81-4.562 5.067.362.32.675.936.675 1.896 0 1.372-.013 2.474-.013 2.82 0 .272.188.59.688.494C19.138 20.627 22 16.77 22 12.253 22 6.588 17.525 2 12 2Z',
                rule: 'evenodd',
              },
            ],
            true
          ),
        })
      );
    }

    refreshDynamicContent() {
      if (this.otaPillEl) {
        this.otaPillEl.textContent = `OTA ${this.configStore.configVersion}`;
      }
      if (this.updateBannerEl && this.updateTextEl && this.updateLinkEl) {
        if (this.configStore.hasCoreUpdate) {
          this.updateTextEl.textContent = `Доступна версия ядра v${this.configStore.latestCoreVersion}`;
          this.updateLinkEl.href = this.configStore.downloadUrl;
          this.updateBannerEl.classList.add('dm-show');
          if (this.fabDotEl) {
            this.fabDotEl.classList.add('dm-dot-update');
          }
        } else {
          this.updateBannerEl.classList.remove('dm-show');
          if (this.fabDotEl) {
            this.fabDotEl.classList.remove('dm-dot-update');
          }
        }
      }
      this.renderPromoCards();
    }

    attachStyles() {
      try {
        if (typeof CSSStyleSheet === 'function' && 'adoptedStyleSheets' in this.shadow) {
          const sheet = new CSSStyleSheet();
          sheet.replaceSync(OVERLAY_STYLES);
          this.shadow.adoptedStyleSheets = [sheet];
          return;
        }
      } catch (_) {}
      const styleNode = this.el('style');
      styleNode.textContent = OVERLAY_STYLES;
      this.shadow.appendChild(styleNode);
    }

    clampFabCoordinates(x, y) {
      const margin = 10;
      const size = 48;
      const maxX = Math.max(margin, this.hostWindow.innerWidth - size - margin);
      const maxY = Math.max(margin, this.hostWindow.innerHeight - size - margin);
      return {
        x: Math.min(Math.max(margin, x), maxX),
        y: Math.min(Math.max(margin, y), maxY),
      };
    }

    applyFabPosition() {
      if (!this.fabEl) {
        return;
      }
      const fallbackX = this.hostWindow.innerWidth - 48 - 18;
      const fallbackY = this.hostWindow.innerHeight - 48 - 18;
      const target = this.position || { x: fallbackX, y: fallbackY };
      const clamped = this.clampFabCoordinates(target.x, target.y);
      this.fabEl.style.left = `${clamped.x}px`;
      this.fabEl.style.top = `${clamped.y}px`;
      this.currentCoords = clamped;
      if (this.isOpen) {
        this.positionPanel();
      }
    }

    positionPanel() {
      if (!this.panelEl) {
        return;
      }
      const vw = this.hostWindow.innerWidth;
      const vh = this.hostWindow.innerHeight;
      const panelW = Math.min(360, vw - 24);
      const panelH = this.panelEl.offsetHeight || 435;
      const gap = 12;

      const anchor = this.currentCoords || { x: vw - 66, y: vh - 66 };
      let left = anchor.x + 48 - panelW;
      if (left < 12) {
        left = 12;
      }
      if (left + panelW > vw - 12) {
        left = vw - panelW - 12;
      }

      let top = anchor.y - panelH - gap;
      if (top < 12) {
        top = anchor.y + 48 + gap;
      }
      if (top + panelH > vh - 12) {
        top = Math.max(12, vh - panelH - 12);
      }

      this.panelEl.style.left = `${Math.round(left)}px`;
      this.panelEl.style.top = `${Math.round(top)}px`;
    }

    syncMinimizedView() {
      if (!this.fabEl || !this.miniTabEl) {
        return;
      }
      if (this.isMinimized) {
        this.fabEl.classList.add('dm-hidden');
        this.miniTabEl.classList.add('dm-visible');
      } else {
        this.fabEl.classList.remove('dm-hidden');
        this.miniTabEl.classList.remove('dm-visible');
      }
    }

    setOpen(openState) {
      this.isOpen = Boolean(openState);
      if (this.isOpen && this.isMinimized) {
        this.saveMinimizedState(false);
        this.syncMinimizedView();
      }
      if (this.panelEl) {
        if (this.isOpen) {
          this.positionPanel();
          this.panelEl.classList.add('dm-open');
        } else {
          this.panelEl.classList.remove('dm-open');
        }
      }
    }

    toggleOpen() {
      this.setOpen(!this.isOpen);
    }

    toggleMinimized() {
      if (!this.isMinimized) {
        this.setOpen(false);
        this.saveMinimizedState(true);
      } else {
        this.saveMinimizedState(false);
      }
      this.syncMinimizedView();
    }

    bindInteractions() {
      const self = this;

      this.fabEl.addEventListener('pointerdown', (ev) => {
        if (ev.button !== 0) {
          return;
        }
        this.fabEl.setPointerCapture(ev.pointerId);
        const rect = this.fabEl.getBoundingClientRect();
        this.dragState = {
          pointerId: ev.pointerId,
          startX: ev.clientX,
          startY: ev.clientY,
          originX: rect.left,
          originY: rect.top,
          moved: false,
        };
      });

      this.fabEl.addEventListener('pointermove', (ev) => {
        if (!this.dragState || ev.pointerId !== this.dragState.pointerId) {
          return;
        }
        const dx = ev.clientX - this.dragState.startX;
        const dy = ev.clientY - this.dragState.startY;
        if (!this.dragState.moved && Math.hypot(dx, dy) > 5) {
          this.dragState.moved = true;
          this.fabEl.classList.add('dm-dragging');
        }
        if (this.dragState.moved) {
          const next = this.clampFabCoordinates(this.dragState.originX + dx, this.dragState.originY + dy);
          this.fabEl.style.left = `${next.x}px`;
          this.fabEl.style.top = `${next.y}px`;
          this.currentCoords = next;
          if (this.isOpen) {
            this.positionPanel();
          }
        }
      });

      const finishPointer = (ev) => {
        if (!this.dragState || ev.pointerId !== this.dragState.pointerId) {
          return;
        }
        const wasDragged = this.dragState.moved;
        this.fabEl.classList.remove('dm-dragging');
        this.dragState = null;

        if (wasDragged && this.currentCoords) {
          this.savePosition(this.currentCoords.x, this.currentCoords.y);
        } else {
          this.toggleOpen();
        }
      };

      this.fabEl.addEventListener('pointerup', finishPointer);
      this.fabEl.addEventListener('pointercancel', finishPointer);

      this.miniTabEl.addEventListener('click', () => {
        this.saveMinimizedState(false);
        this.syncMinimizedView();
        this.setOpen(true);
      });

      this.doc.addEventListener('pointerdown', (ev) => {
        if (!self.isOpen) {
          return;
        }
        const path = typeof ev.composedPath === 'function' ? ev.composedPath() : [];
        if (path.indexOf(self.hostEl) === -1) {
          self.setOpen(false);
        }
      });

      this.doc.addEventListener('keydown', (ev) => {
        if (ev.key === 'Escape' && self.isOpen) {
          self.setOpen(false);
        }
      });

      this.hostWindow.addEventListener('resize', () => {
        self.applyFabPosition();
      });
    }

    buildDom() {
      this.hostEl = this.doc.createElement('div');
      this.hostEl.setAttribute('data-dm-flow-bridge-ui', DEFAULT_BRAND.version);
      this.shadow = this.hostEl.attachShadow({ mode: 'open' });
      this.attachStyles();

      // 1. Floating Brand Icon Button
      this.fabEl = this.el('button', 'dm-fab');
      this.fabEl.type = 'button';
      this.fabEl.title = 'DonMatteo Eco System — Flow Bridge';
      this.fabEl.setAttribute('aria-label', 'Открыть меню DonMatteo Eco System');

      const fabImg = this.el('img', 'dm-fab-img');
      fabImg.src = DEFAULT_BRAND.iconDataUri;
      fabImg.alt = 'DonMatteo Flow Bridge';
      const fabFallback = this.el('span', 'dm-fab-fallback', 'DM');
      fabImg.addEventListener('error', () => {
        fabImg.style.display = 'none';
        fabFallback.style.display = 'block';
      });

      this.fabDotEl = this.el('span', 'dm-fab-dot');
      this.fabEl.appendChild(fabImg);
      this.fabEl.appendChild(fabFallback);
      this.fabEl.appendChild(this.fabDotEl);

      // 2. Minimized Edge Tab
      this.miniTabEl = this.el('button', 'dm-mini-tab', '‹');
      this.miniTabEl.type = 'button';
      this.miniTabEl.title = 'Развернуть DonMatteo Flow Bridge';

      // 3. Popover Info & Promo Panel
      this.panelEl = this.el('section', 'dm-panel');
      this.panelEl.setAttribute('role', 'dialog');
      this.panelEl.setAttribute('aria-label', 'DonMatteo Eco System — Flow Bridge');
      this.panelEl.appendChild(this.el('div', 'dm-prism-bar'));

      const body = this.el('div', 'dm-body');

      // Header
      const header = this.el('header', 'dm-header');
      const logoImg = this.el('img', 'dm-logo');
      logoImg.src = DEFAULT_BRAND.iconDataUri;
      logoImg.alt = 'DonMatteo Flow Bridge';
      logoImg.addEventListener('error', () => {
        logoImg.style.display = 'none';
      });

      const brand = this.el('div', 'dm-brand');
      brand.appendChild(this.el('span', 'dm-eco-tag', 'DONMATTEO ECO SYSTEM'));
      const titleRow = this.el('div', 'dm-title-row');
      titleRow.appendChild(this.el('span', 'dm-title', 'Flow Bridge'));
      titleRow.appendChild(this.el('span', 'dm-version', DEFAULT_BRAND.shortVersion));
      brand.appendChild(titleRow);

      const closeBtn = this.el('button', 'dm-close-btn', '×');
      closeBtn.type = 'button';
      closeBtn.title = 'Закрыть';
      closeBtn.addEventListener('click', () => this.setOpen(false));

      header.appendChild(logoImg);
      header.appendChild(brand);
      header.appendChild(closeBtn);
      body.appendChild(header);

      // Core Update Banner (shown only when newer core version is published)
      this.updateBannerEl = this.el('div', 'dm-update-banner');
      this.updateTextEl = this.el('span', 'dm-update-text', '');
      this.updateLinkEl = this.el('a', 'dm-update-link', 'Обновить ↗');
      this.updateLinkEl.href = DEFAULT_BRAND.downloadUrl;
      this.updateLinkEl.target = '_blank';
      this.updateLinkEl.rel = 'noopener noreferrer';
      this.updateBannerEl.appendChild(this.updateTextEl);
      this.updateBannerEl.appendChild(this.updateLinkEl);
      body.appendChild(this.updateBannerEl);

      // Active Status Card
      const statusCard = this.el('div', 'dm-status-card');
      const statusRow = this.el('div', 'dm-status-row');
      statusRow.appendChild(this.el('span', 'dm-pulse'));
      statusRow.appendChild(this.el('span', 'dm-status-label', 'Модуль активен'));
      this.otaPillEl = this.el('span', 'dm-status-pill', `OTA ${this.configStore.configVersion}`);
      statusRow.appendChild(this.otaPillEl);

      const statusDesc = this.el('p', 'dm-status-desc');
      statusDesc.appendChild(this.doc.createTextNode('Региональные ограничения '));
      statusDesc.appendChild(this.el('strong', '', 'flow.google.com'));
      statusDesc.appendChild(this.doc.createTextNode(' сняты автоматически. Правила обновляются OTA.'));

      statusCard.appendChild(statusRow);
      statusCard.appendChild(statusDesc);
      body.appendChild(statusCard);

      // Ecosystem Promo Section
      const secHead = this.el('div', 'dm-section-head');
      secHead.appendChild(this.el('span', 'dm-section-title', 'Экосистема DonMatteo'));
      secHead.appendChild(this.el('span', 'dm-section-line'));
      body.appendChild(secHead);

      this.promoListEl = this.el('div', 'dm-promo-list');
      body.appendChild(this.promoListEl);

      // Footer
      const footer = this.el('footer', 'dm-footer');
      const repoLink = this.el('a', '', 'Репозиторий Flow Bridge ↗');
      repoLink.href = DEFAULT_BRAND.repoUrl;
      repoLink.target = '_blank';
      repoLink.rel = 'noopener noreferrer';

      const minBtn = this.el('button', 'dm-min-btn', 'Свернуть иконку');
      minBtn.type = 'button';
      minBtn.addEventListener('click', () => this.toggleMinimized());

      footer.appendChild(repoLink);
      footer.appendChild(minBtn);
      body.appendChild(footer);

      this.panelEl.appendChild(body);
      this.shadow.appendChild(this.panelEl);
      this.shadow.appendChild(this.fabEl);
      this.shadow.appendChild(this.miniTabEl);

      this.refreshDynamicContent();
      this.bindInteractions();
      this.applyFabPosition();
      this.syncMinimizedView();
    }

    registerTampermonkeyMenu() {
      if (typeof GM_registerMenuCommand !== 'function') {
        return;
      }
      try {
        GM_registerMenuCommand('⚡ Панель DonMatteo Eco System', () => {
          this.setOpen(true);
        });
        GM_registerMenuCommand('🛒 DonMatteo Shop (reshala-app-portal.ru)', () => {
          this.openExternal(this.configStore.promo.shop.url);
        });
        GM_registerMenuCommand('🐙 GitHub Профиль Экосистемы', () => {
          this.openExternal(this.configStore.promo.ecosystem.url);
        });
        GM_registerMenuCommand('👁 Показать / свернуть иконку на странице', () => {
          this.toggleMinimized();
        });
      } catch (_) {}
    }

    attachToBody() {
      if (!this.doc || !this.doc.body) {
        return false;
      }
      if (!this.hostEl) {
        this.buildDom();
      }
      if (!this.hostEl.isConnected) {
        this.doc.body.appendChild(this.hostEl);
        this.applyFabPosition();
      }
      return true;
    }

    mount() {
      try {
        if (this.hostWindow.self !== this.hostWindow.top) {
          return;
        }
      } catch (_) {
        return;
      }

      this.registerTampermonkeyMenu();

      const ensureMounted = () => {
        if (this.attachToBody()) {
          return;
        }
        const observer = new MutationObserver(() => {
          if (this.attachToBody()) {
            observer.disconnect();
          }
        });
        observer.observe(this.doc.documentElement || this.doc, {
          childList: true,
          subtree: true,
        });
      };

      if (this.doc.readyState === 'loading') {
        this.doc.addEventListener('DOMContentLoaded', ensureMounted, { once: true });
      } else {
        ensureMounted();
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 8. DonMatteo Eco System Bootstrapper
  // ---------------------------------------------------------------------------
  const configStore = new LiveConfigStore(HOST);
  const flagShield = new RuntimeFlagShield(HOST, configStore);
  const wireCodec = new WireFrameCodec(configStore);
  const payloadNormalizer = new AvailabilityNormalizer(configStore);
  const transportBridge = new TransportBridge(HOST, configStore, wireCodec, payloadNormalizer);
  const overlayWidget = new EcosystemOverlayWidget(HOST, configStore);

  flagShield.attach();
  transportBridge.install();
  configStore.listenForBridgeUpdates();
  configStore.syncUserscriptOtaIfAvailable();
  overlayWidget.mount();
})(typeof globalThis !== 'undefined' ? globalThis : window);
