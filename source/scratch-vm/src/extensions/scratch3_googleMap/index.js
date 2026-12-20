const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');
const msg = require('./translation');
const formatMessage = require('format-message');

const GOOGLE_MAP_API_KEY = 'AIzaSyDQyvBdtQG4wBygmCMLjNhniJXd55PXLyA';
// AdvancedMarkerElement 需要 Map ID；DEMO_MAP_ID 為 Google 官方測試用 ID
const GOOGLE_MAP_ID = 'DEMO_MAP_ID';
const currentLocale = () => {
    const locale = formatMessage.setup().locale;
    if (locale === 'zh-tw' || locale === 'zh-cn') return locale;
    return 'en';
};

const text = key => msg[key][currentLocale()];

const mapScriptUrl = () => {
    const language = currentLocale() === 'zh-cn' ? 'zh-CN' :
        (currentLocale() === 'zh-tw' ? 'zh-TW' : 'en');
    return 'https://maps.googleapis.com/maps/api/js?region=TW&language=' + language +
        `&key=${GOOGLE_MAP_API_KEY}&libraries=marker&callback=initMap&loading=async`;
};

const DEFAULT_COLOR = 'EA4335';
const COLORS = {
    red: 'EA4335',
    yellow: 'FFFF00',
    green: '00FF00',
    blue: '4285F4'
};
const TRAVEL_MODES = ['DRIVING', 'TRANSIT', 'WALKING'];
const MARKER_TYPE = {
    DEFAULT: 'default',
    PIN: 'pin',
    IMAGE: 'image'
};
// 匯入資料時，若找不到自訂欄位名稱，就改用繁中或簡中欄位
const ZH_FIELD_NAMES = {
    name: '名稱',
    longitude: '經度',
    latitude: '緯度',
    note: '備註',
    color: '顏色',
    link: '圖片連結'
};
const CN_FIELD_NAMES = {
    name: '名称',
    longitude: '经度',
    latitude: '纬度',
    note: '备注',
    color: '颜色',
    link: '图片链接'
};

let theLocale = null;
let googleMapsApiPromise = null;

// 在 Scratch 主頁面載入 Google Maps JavaScript API（不開視窗計算距離時使用），只會載入一次
const loadGoogleMapsApi = function () {
    if (window.google && window.google.maps && window.google.maps.importLibrary) {
        return Promise.resolve(window.google.maps);
    }
    if (!googleMapsApiPromise) {
        googleMapsApiPromise = new Promise((resolve, reject) => {
            const callbackName = '__scratchGoogleMapLoaded';
            window[callbackName] = () => {
                delete window[callbackName];
                resolve(window.google.maps);
            };
            const script = document.createElement('script');
            script.src =
                `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAP_API_KEY}` +
                `&loading=async&callback=${callbackName}`;
            script.async = true;
            script.onerror = () => {
                googleMapsApiPromise = null;
                reject(new Error(text('apiLoadFailed')));
            };
            document.head.appendChild(script);
        });
    }
    return googleMapsApiPromise;
};

const isBlank = value =>
    value === null || typeof value === 'undefined' || String(value).trim() === '';
const toNumberOrNull = value =>
    (isBlank(value) || !Number.isFinite(Number(value)) ? null : Number(value));
const sumDistanceKm = legs =>
    (legs.reduce((sum, leg) => sum + leg.distance.value, 0) / 1000).toFixed(2);

// 放進 <script> 的 JSON 必須跳脫 "<"，避免資料中的 </script> 提前結束腳本
const toScriptJson = value => JSON.stringify(value).replace(/</g, '\\u003c');

const WINDOW_STYLES = `
:root {
    --accent: #1a73e8;
    --accent-soft: #e8f0fe;
    --text: #1f2937;
    --muted: #6b7280;
    --line: #e5e7eb;
    --header: #0f172a;
    --sidebar-width: 320px;
}
* {
    box-sizing: border-box;
}
html, body {
    height: 100%;
    margin: 0;
}
body {
    font-family: "Segoe UI", "Noto Sans TC", "Microsoft JhengHei", sans-serif;
    color: var(--text);
    background: #0f172a;
}
.app {
    display: flex;
    flex-direction: column;
    height: 100%;
}
.app-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    min-height: 56px;
    padding: 0 18px;
    background: var(--header);
    color: #fff;
    flex-shrink: 0;
}
.brand {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
}
.brand-mark {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    flex-shrink: 0;
    background: var(--accent);
    display: grid;
    place-items: center;
}
.brand-mark svg {
    width: 18px;
    height: 18px;
    fill: #fff;
}
.brand h1 {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
    letter-spacing: .02em;
}
.brand p {
    margin: 2px 0 0;
    font-size: 12px;
    color: #94a3b8;
}
.header-actions {
    display: flex;
    align-items: center;
    gap: 8px;
}
.chip,
.btn {
    border: 0;
    border-radius: 999px;
    font: inherit;
    cursor: pointer;
}
.chip {
    background: rgba(255, 255, 255, .12);
    color: #e2e8f0;
    padding: 6px 10px;
    font-size: 12px;
    cursor: default;
}
.btn {
    background: var(--accent);
    color: #fff;
    padding: 8px 14px;
    font-size: 13px;
    font-weight: 600;
}
.btn:hover {
    filter: brightness(1.08);
}
.btn:disabled {
    opacity: .65;
    cursor: default;
    filter: none;
}
.btn.ghost {
    background: rgba(255, 255, 255, .12);
}
.app-body {
    display: flex;
    flex: 1;
    min-height: 0;
    background: #fff;
}
#map {
    flex: 1;
    min-width: 0;
    height: 100%;
}
.sidebar {
    width: var(--sidebar-width);
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    border-left: 1px solid var(--line);
    background: #f8fafc;
}
.sidebar-head {
    padding: 14px 14px 10px;
}
.sidebar-head h2 {
    margin: 0 0 10px;
    font-size: 13px;
    color: var(--muted);
    font-weight: 700;
    letter-spacing: .08em;
}
#search {
    width: 100%;
    border: 1px solid var(--line);
    border-radius: 10px;
    padding: 9px 12px;
    font: inherit;
    font-size: 14px;
    outline: none;
    background: #fff;
}
#search:focus {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px var(--accent-soft);
}
#place-list {
    flex: 1;
    overflow: auto;
    padding: 6px 10px 14px;
}
.place-item {
    display: flex;
    gap: 10px;
    width: 100%;
    text-align: left;
    border: 1px solid transparent;
    border-radius: 12px;
    padding: 10px;
    margin-bottom: 6px;
    background: #fff;
    cursor: pointer;
    font: inherit;
    color: inherit;
    box-shadow: 0 1px 2px rgba(15, 23, 42, .06);
}
.place-item[hidden] {
    display: none;
}
.place-item:hover {
    border-color: #c7d2fe;
}
.place-item.active {
    border-color: var(--accent);
    background: var(--accent-soft);
}
.place-index {
    width: 26px;
    height: 26px;
    border-radius: 50%;
    flex-shrink: 0;
    display: grid;
    place-items: center;
    background: var(--accent);
    color: #fff;
    font-size: 12px;
    font-weight: 700;
}
.place-body {
    min-width: 0;
}
.place-title {
    font-size: 14px;
    font-weight: 700;
    line-height: 1.3;
}
.place-note,
.place-coords {
    margin-top: 3px;
    font-size: 12px;
    color: var(--muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
.empty-state {
    padding: 24px 12px;
    text-align: center;
    color: var(--muted);
    font-size: 13px;
}
.info-card {
    min-width: 200px;
    max-width: 280px;
    font-family: inherit;
}
.info-card h2 {
    margin: 0 0 8px;
    font-size: 16px;
}
.info-card .info-photo {
    display: block;
    width: 100%;
    max-height: 140px;
    object-fit: cover;
    border-radius: 8px;
    margin-bottom: 8px;
}
.info-card .remark {
    margin: 0 0 8px;
    font-size: 13px;
    line-height: 1.5;
    color: var(--text);
}
.info-card dl {
    margin: 0;
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 4px 10px;
    font-size: 12px;
}
.info-card dt {
    color: var(--muted);
    font-weight: 600;
}
.info-card dd {
    margin: 0;
    color: var(--text);
}
.info-card .info-download {
    margin-top: 10px;
    font-size: 12px;
    padding: 6px 12px;
}
.route-card {
    position: absolute;
    left: 16px;
    bottom: 16px;
    z-index: 2;
    width: min(420px, calc(100% - 32px));
    background: #fff;
    border-radius: 16px;
    padding: 16px 18px;
    box-shadow: 0 12px 40px rgba(15, 23, 42, .18);
}
.route-card .status {
    margin: 0;
    color: var(--muted);
    font-size: 13px;
}
.route-card h2 {
    margin: 0 0 8px;
    font-size: 15px;
}
.route-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 10px;
}
.route-meta span {
    background: var(--accent-soft);
    color: #174ea6;
    border-radius: 999px;
    padding: 4px 10px;
    font-size: 12px;
    font-weight: 700;
}
.map-stage {
    position: relative;
    flex: 1;
    min-width: 0;
}
.map-stage #map {
    width: 100%;
    height: 100%;
}
@media (max-width: 800px) {
    .app-body {
        flex-direction: column;
    }
    .sidebar {
        width: 100%;
        height: 38%;
        border-left: 0;
        border-top: 1px solid var(--line);
    }
}
`;

const buildWindowHtml = (bodyHtml, variables, script) => `<!DOCTYPE html>
<html lang="${currentLocale()}">
<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${text('windowTitle')}</title>
    <style>${WINDOW_STYLES}</style>
</head>
<body>
    ${bodyHtml}
    <script>
${Object.keys(variables).map(name =>
    `var ${name} = ${toScriptJson(variables[name])};`
).join('\n')}
${MAP_COMMON_SCRIPT}
${script}
    </script>
    <script src="${mapScriptUrl()}" defer></script>
</body>
</html>`;

const MAP_COMMON_SCRIPT = `
(function () {
    var originalGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, attributes) {
        if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') {
            attributes = Object.assign({}, attributes || {}, { preserveDrawingBuffer: true });
        }
        return originalGetContext.call(this, type, attributes);
    };
})();

var openedInfoWindow = null;
var suppressMapClick = false;
var exportMarkers = [];

function closeOpenedInfo() {
    if (!openedInfoWindow) {
        return;
    }
    openedInfoWindow.close();
    openedInfoWindow = null;
    if (typeof setActiveItem === 'function') {
        setActiveItem(null);
    }
}

function bindMapDismiss() {
    map.addListener('click', function () {
        if (suppressMapClick) {
            suppressMapClick = false;
            return;
        }
        closeOpenedInfo();
    });
    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') {
            closeOpenedInfo();
        }
    });
}

function openInfoOnMarker(infoWindow, marker) {
    suppressMapClick = true;
    if (openedInfoWindow && openedInfoWindow !== infoWindow) {
        openedInfoWindow.close();
    }
    infoWindow.open({ map: map, anchor: marker });
    openedInfoWindow = infoWindow;
    google.maps.event.clearListeners(infoWindow, 'closeclick');
    infoWindow.addListener('closeclick', closeOpenedInfo);
    setTimeout(function () {
        suppressMapClick = false;
    }, 0);
}

function rememberMarker(marker, color) {
    exportMarkers.push({
        marker: marker,
        color: color || '#EA4335'
    });
}

function saveBlob(blob, fileName) {
    var link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () {
        URL.revokeObjectURL(link.href);
    }, 1000);
}

function downloadUrl(url, fileName) {
    return fetch(url).then(function (response) {
        if (!response.ok) {
            throw new Error('download failed');
        }
        return response.blob();
    }).then(function (blob) {
        saveBlob(blob, fileName);
    }).catch(function () {
        var link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        link.target = '_blank';
        link.rel = 'noopener';
        document.body.appendChild(link);
        link.click();
        link.remove();
    });
}

function markerVisual(marker) {
    return marker.content || marker.element;
}

function inlineComputedStyle(source, target) {
    var computed = window.getComputedStyle(source);
    var cssText = '';
    for (var i = 0; i < computed.length; i++) {
        var prop = computed[i];
        cssText += prop + ':' + computed.getPropertyValue(prop) + ';';
    }
    target.setAttribute('style', cssText);
    var sourceChildren = source.children || [];
    var targetChildren = target.children || [];
    for (var child = 0; child < sourceChildren.length; child++) {
        if (targetChildren[child]) {
            inlineComputedStyle(sourceChildren[child], targetChildren[child]);
        }
    }
}

function canvasHasPixels(canvas) {
    try {
        var sample = document.createElement('canvas');
        sample.width = 8;
        sample.height = 8;
        var sampleCtx = sample.getContext('2d');
        sampleCtx.drawImage(
            canvas,
            Math.max(0, canvas.width / 2 - 4),
            Math.max(0, canvas.height / 2 - 4),
            8,
            8,
            0,
            0,
            8,
            8
        );
        var pixels = sampleCtx.getImageData(0, 0, 8, 8).data;
        for (var i = 3; i < pixels.length; i += 4) {
            if (pixels[i] > 8) {
                return true;
            }
        }
        return false;
    } catch (error) {
        return false;
    }
}

function mostlyTransparent(canvas) {
    var pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
    for (var i = 3; i < pixels.length; i += 16) {
        if (pixels[i] > 10) {
            return false;
        }
    }
    return true;
}

function rasterizeElement(element) {
    return new Promise(function (resolve) {
        try {
            var rect = element.getBoundingClientRect();
            var width = Math.max(1, Math.ceil(rect.width));
            var height = Math.max(1, Math.ceil(rect.height));
            if (element.tagName === 'IMG' && element.complete && element.naturalWidth) {
                var probe = document.createElement('canvas');
                probe.width = 1;
                probe.height = 1;
                probe.getContext('2d').drawImage(element, 0, 0, 1, 1);
                probe.toDataURL();
                resolve(element);
                return;
            }
            var clone = element.cloneNode(true);
            inlineComputedStyle(element, clone);
            clone.style.position = 'relative';
            clone.style.left = '0';
            clone.style.top = '0';
            clone.style.right = 'auto';
            clone.style.bottom = 'auto';
            clone.style.margin = '0';
            clone.style.transform = 'none';
            clone.style.width = width + 'px';
            clone.style.height = height + 'px';
            var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + width +
                '" height="' + height + '"><foreignObject width="' + width +
                '" height="' + height + '"><div xmlns="http://www.w3.org/1999/xhtml">' +
                new XMLSerializer().serializeToString(clone) +
                '</div></foreignObject></svg>';
            var image = new Image();
            image.onload = function () {
                try {
                    var test = document.createElement('canvas');
                    test.width = width;
                    test.height = height;
                    test.getContext('2d').drawImage(image, 0, 0);
                    if (mostlyTransparent(test)) {
                        resolve(null);
                        return;
                    }
                    test.toDataURL();
                    resolve(image);
                } catch (error) {
                    resolve(null);
                }
            };
            image.onerror = function () {
                resolve(null);
            };
            image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
        } catch (error) {
            resolve(null);
        }
    });
}

function drawPin(ctx, x, y, color, title) {
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.arc(0, -16, 9, Math.PI, 0);
    ctx.bezierCurveTo(9, -6, 2, -4, 0, 0);
    ctx.bezierCurveTo(-2, -4, -9, -6, -9, -16);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -16, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    if (title) {
        ctx.font = '600 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#ffffff';
        ctx.strokeText(title, 0, 4);
        ctx.fillStyle = '#1f2937';
        ctx.fillText(title, 0, 4);
    }
    ctx.restore();
}

function mapLayers(mapEl, mapRect) {
    var layers = [];
    Array.prototype.forEach.call(mapEl.querySelectorAll('img, canvas'), function (element) {
        var rect = element.getBoundingClientRect();
        if (rect.width < 8 || rect.height < 8) {
            return;
        }
        if (rect.right <= mapRect.left || rect.left >= mapRect.right ||
            rect.bottom <= mapRect.top || rect.top >= mapRect.bottom) {
            return;
        }
        layers.push({
            element: element,
            x: rect.left - mapRect.left,
            y: rect.top - mapRect.top,
            width: rect.width,
            height: rect.height
        });
    });
    return layers;
}

function blobToImage(blob) {
    if (window.createImageBitmap) {
        return createImageBitmap(blob);
    }
    return new Promise(function (resolve, reject) {
        var url = URL.createObjectURL(blob);
        var image = new Image();
        image.onload = function () {
            URL.revokeObjectURL(url);
            resolve(image);
        };
        image.onerror = function () {
            URL.revokeObjectURL(url);
            reject(new Error('image'));
        };
        image.src = url;
    });
}

function loadLayerImage(layer) {
    var element = layer.element;
    if (element.tagName === 'CANVAS') {
        return Promise.resolve(canvasHasPixels(element) ? element : null);
    }
    var src = element.currentSrc || element.src || '';
    if (!src) {
        return Promise.resolve(null);
    }
    if (src.indexOf('data:') === 0) {
        return Promise.resolve(element);
    }
    return fetch(src).then(function (response) {
        if (!response.ok) {
            throw new Error('tile');
        }
        return response.blob();
    }).then(blobToImage).catch(function () {
        return null;
    });
}

function rasterizeWindow(root) {
    return new Promise(function (resolve) {
        try {
            var width = Math.max(1, document.documentElement.clientWidth);
            var height = Math.max(1, document.documentElement.clientHeight);
            var clone = root.cloneNode(true);
            inlineComputedStyle(root, clone);
            var mapClone = clone.querySelector('#map');
            if (mapClone) {
                mapClone.innerHTML = '';
                mapClone.style.background = 'transparent';
                mapClone.style.backgroundColor = 'transparent';
            }
            clone.style.position = 'relative';
            clone.style.left = '0';
            clone.style.top = '0';
            clone.style.margin = '0';
            clone.style.transform = 'none';
            clone.style.width = width + 'px';
            clone.style.height = height + 'px';
            clone.style.overflow = 'hidden';
            var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + width +
                '" height="' + height + '"><foreignObject width="' + width +
                '" height="' + height + '"><div xmlns="http://www.w3.org/1999/xhtml">' +
                new XMLSerializer().serializeToString(clone) +
                '</div></foreignObject></svg>';
            var image = new Image();
            image.onload = function () {
                try {
                    var test = document.createElement('canvas');
                    test.width = width;
                    test.height = height;
                    test.getContext('2d').drawImage(image, 0, 0);
                    if (mostlyTransparent(test)) {
                        resolve(null);
                        return;
                    }
                    test.toDataURL();
                    resolve(image);
                } catch (error) {
                    resolve(null);
                }
            };
            image.onerror = function () {
                resolve(null);
            };
            image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
        } catch (error) {
            resolve(null);
        }
    });
}

function drawElementShot(ctx, element) {
    if (!element) {
        return Promise.resolve();
    }
    var rect = element.getBoundingClientRect();
    if (!rect.width || !rect.height) {
        return Promise.resolve();
    }
    return rasterizeElement(element).then(function (image) {
        if (image) {
            ctx.drawImage(image, rect.left, rect.top, rect.width, rect.height);
        }
    });
}

function roundRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + width, y, x + width, y + height, radius);
    ctx.arcTo(x + width, y + height, x, y + height, radius);
    ctx.arcTo(x, y + height, x, y, radius);
    ctx.arcTo(x, y, x + width, y, radius);
    ctx.closePath();
}

function drawRouteCard(ctx) {
    var card = document.querySelector('.route-card');
    if (!card) {
        return;
    }
    var rect = card.getBoundingClientRect();
    if (!rect.width || !rect.height) {
        return;
    }
    var title = card.querySelector('h2');
    var status = card.querySelector('.status');
    var chips = card.querySelectorAll('.route-meta span');
    ctx.save();
    ctx.shadowColor = 'rgba(15, 23, 42, 0.18)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, rect.left, rect.top, rect.width, rect.height, 16);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.clip();
    var x = rect.left + 18;
    var y = rect.top + 16;
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#1f2937';
    ctx.font = '600 15px "Segoe UI", "Microsoft JhengHei", sans-serif';
    if (title && title.textContent) {
        ctx.fillText(title.textContent, x, y);
        y += 28;
    }
    if (status && status.textContent) {
        ctx.fillStyle = '#6b7280';
        ctx.font = '13px "Segoe UI", "Microsoft JhengHei", sans-serif';
        ctx.fillText(status.textContent, x, y);
        y += 26;
    }
    var chipX = x;
    ctx.font = '700 12px "Segoe UI", "Microsoft JhengHei", sans-serif';
    Array.prototype.forEach.call(chips, function (chip) {
        var label = chip.textContent || '';
        if (!label) {
            return;
        }
        var chipWidth = ctx.measureText(label).width + 20;
        ctx.fillStyle = '#e8f0fe';
        roundRect(ctx, chipX, y, chipWidth, 22, 11);
        ctx.fill();
        ctx.fillStyle = '#174ea6';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, chipX + 10, y + 11);
        ctx.textBaseline = 'top';
        chipX += chipWidth + 8;
    });
    ctx.restore();
}

function outputToBlob(output) {
    return new Promise(function (resolve, reject) {
        try {
            output.toBlob(function (blob) {
                if (!blob) {
                    reject(new Error('empty image'));
                    return;
                }
                resolve(blob);
            }, 'image/png');
        } catch (error) {
            reject(error);
        }
    });
}

function captureMapImage() {
    var mapEl = document.getElementById('map');
    var mapRect = mapEl.getBoundingClientRect();
    var width = Math.max(1, document.documentElement.clientWidth);
    var height = Math.max(1, document.documentElement.clientHeight);
    var layers = mapLayers(mapEl, mapRect).map(function (layer) {
        return {
            element: layer.element,
            x: mapRect.left + layer.x,
            y: mapRect.top + layer.y,
            width: layer.width,
            height: layer.height
        };
    });
    var markers = exportMarkers.map(function (item) {
        var element = markerVisual(item.marker);
        if (!element || !element.getBoundingClientRect) {
            return null;
        }
        var rect = element.getBoundingClientRect();
        if (!rect.width || !rect.height) {
            return null;
        }
        return {
            item: item,
            element: element,
            x: rect.left,
            y: rect.top,
            width: rect.width,
            height: rect.height
        };
    }).filter(function (marker) {
        return marker;
    });
    var root = document.querySelector('.app') || document.body;

    return Promise.all([
        rasterizeWindow(root),
        Promise.all(layers.map(function (layer) {
            return loadLayerImage(layer).then(function (image) {
                return image ? { layer: layer, image: image } : null;
            });
        }))
    ]).then(function (results) {
        var windowImage = results[0];
        var usable = results[1].filter(function (entry) {
            return entry;
        });
        if (!usable.length) {
            throw new Error('blank map');
        }
        var scale = 2;
        var output = document.createElement('canvas');
        output.width = Math.round(width * scale);
        output.height = Math.round(height * scale);
        var ctx = output.getContext('2d');
        ctx.scale(scale, scale);
        ctx.fillStyle = window.getComputedStyle(document.body).backgroundColor || '#0f172a';
        ctx.fillRect(0, 0, width, height);
        if (windowImage) {
            ctx.drawImage(windowImage, 0, 0, width, height);
        }
        var chrome = windowImage ? [] : [
            document.querySelector('.app-header'),
            document.querySelector('.sidebar')
        ];
        return Promise.all(chrome.map(function (element) {
            return drawElementShot(ctx, element);
        })).then(function () {
            ctx.save();
            ctx.beginPath();
            ctx.rect(mapRect.left, mapRect.top, mapRect.width, mapRect.height);
            ctx.clip();
            usable.forEach(function (entry) {
                ctx.drawImage(
                    entry.image,
                    entry.layer.x,
                    entry.layer.y,
                    entry.layer.width,
                    entry.layer.height
                );
            });
            ctx.restore();
            return Promise.all(markers.map(function (marker) {
                return rasterizeElement(marker.element).then(function (image) {
                    if (image) {
                        ctx.drawImage(image, marker.x, marker.y, marker.width, marker.height);
                        return;
                    }
                    drawPin(
                        ctx,
                        marker.x + marker.width / 2,
                        marker.y + marker.height,
                        marker.item.color,
                        marker.item.marker.title || ''
                    );
                });
            }));
        }).then(function () {
            var overlays = [];
            Array.prototype.forEach.call(
                document.querySelectorAll('.gmnoprint, .gm-svpc, .gm-style-cc, .gm-style-iw-a, .gm-style-iw'),
                function (element) {
                    overlays.push(element);
                }
            );
            return overlays.reduce(function (chain, element) {
                return chain.then(function () {
                    return drawElementShot(ctx, element);
                });
            }, Promise.resolve());
        }).then(function () {
            drawRouteCard(ctx);
            return outputToBlob(output);
        });
    });
}

function bindDownloadButton() {
    var button = document.getElementById('download-map');
    if (!button) {
        return;
    }
    button.addEventListener('click', function () {
        button.disabled = true;
        captureMapImage().catch(function () {
            return new Promise(function (resolve) {
                setTimeout(resolve, 400);
            }).then(captureMapImage);
        }).then(function (blob) {
            saveBlob(blob, ui.downloadFileName);
        }).catch(function () {
            window.alert(ui.downloadError);
        }).then(function () {
            button.disabled = false;
        });
    });
}
`;

/**
 * 在此聲明致謝，感謝石原純也(Junya Ishihara)先生提供 Github 開源專案
 * 標記地圖視窗的程式碼源自 sheet2gmap 專案改編而來
 * champierre/sheet2gmap 專案來源：https://github.com/champierre/sheet2gmap/
 */
const MARKER_WINDOW_SCRIPT = `
var map;
var bounds;
var placeItems = [];

function initMap() {
    map = new google.maps.Map(document.getElementById('map'), {
        center: { lat: markerData[0].lat, lng: markerData[0].lng },
        zoom: 16,
        mapId: mapId,
        mapTypeControl: true,
        fullscreenControl: true,
        streetViewControl: true,
        clickableIcons: false
    });
    bounds = new google.maps.LatLngBounds();
    var list = document.getElementById('place-list');

    markerData.forEach(function (data, i) {
        var marker = new google.maps.marker.AdvancedMarkerElement(markerOptions(data));
        rememberMarker(marker, markerColor(data));
        var infoWindow = new google.maps.InfoWindow({ content: infoContent(data) });
        var item = createPlaceItem(data, i);
        var openPlace = function () {
            openInfoOnMarker(infoWindow, marker);
            map.panTo({ lat: data.lat, lng: data.lng });
            setActiveItem(item);
        };
        bindMarkerClick(marker, openPlace);
        item.addEventListener('click', openPlace);
        list.appendChild(item);
        placeItems.push(item);
        bounds.extend({ lat: data.lat, lng: data.lng });
    });

    if (markerData.length > 1) {
        map.fitBounds(bounds);
    }
    bindSidebarControls();
    bindMapDismiss();
    bindDownloadButton();
}
window.initMap = initMap;

function bindSidebarControls() {
    var search = document.getElementById('search');
    var emptyState = document.getElementById('empty-state');
    var fitButton = document.getElementById('fit-all');
    search.addEventListener('input', function () {
        var query = search.value.trim().toLowerCase();
        var visible = 0;
        placeItems.forEach(function (item) {
            var matched = !query || item.dataset.search.indexOf(query) !== -1;
            item.hidden = !matched;
            if (matched) {
                visible += 1;
            }
        });
        emptyState.hidden = visible !== 0;
    });
    fitButton.addEventListener('click', function () {
        if (markerData.length > 1) {
            map.fitBounds(bounds);
        } else {
            map.panTo({ lat: markerData[0].lat, lng: markerData[0].lng });
        }
    });
}

function setActiveItem(item) {
    placeItems.forEach(function (el) {
        el.classList.toggle('active', el === item);
    });
}

function createPlaceItem(data, i) {
    var item = createElement('button');
    item.type = 'button';
    item.className = 'place-item';
    item.dataset.search = (data.label + ' ' + (data.remark || '')).toLowerCase();

    var index = createElement('span', String(i + 1));
    index.className = 'place-index';

    var body = createElement('span');
    body.className = 'place-body';

    var title = createElement('div', data.label);
    title.className = 'place-title';
    body.appendChild(title);

    if (data.remark) {
        var note = createElement('div', data.remark);
        note.className = 'place-note';
        body.appendChild(note);
    }

    var coords = createElement('div', data.lat.toFixed(5) + ', ' + data.lng.toFixed(5));
    coords.className = 'place-coords';
    body.appendChild(coords);

    item.appendChild(index);
    item.appendChild(body);
    return item;
}

function createElement(tag, text) {
    var element = document.createElement(tag);
    if (text) {
        element.textContent = text;
    }
    return element;
}

function bindMarkerClick(marker, onClick) {
    marker.addEventListener('gmp-click', onClick);
    marker.addEventListener('click', onClick);
    if (marker.content) {
        marker.content.style.cursor = 'pointer';
        marker.content.addEventListener('click', function (event) {
            event.stopPropagation();
            onClick();
        });
    }
}

function markerColor(data) {
    if (data.type === 'pin' && data.color) {
        return data.color.charAt(0) === '#' ? data.color : '#' + data.color;
    }
    return '#EA4335';
}

function markerOptions(data) {
    var options = {
        position: { lat: data.lat, lng: data.lng },
        map: map,
        title: data.label,
        gmpClickable: true
    };
    if (data.type === 'pin') {
        var color = data.color.charAt(0) === '#' ? data.color : '#' + data.color;
        options.content = new google.maps.marker.PinElement({
            background: color,
            borderColor: color,
            glyphColor: '#FFFFFF',
            scale: data.scale || 1
        }).element;
    } else if (data.type === 'image') {
        var img = createElement('img');
        img.src = data.photo;
        img.width = imageSize.width;
        img.height = imageSize.height;
        img.style.objectFit = 'cover';
        img.style.borderRadius = '8px';
        img.style.border = '2px solid #fff';
        img.style.boxShadow = '0 2px 8px rgba(0,0,0,.25)';
        img.style.cursor = 'pointer';
        options.content = img;
    }
    return options;
}

function appendInfoRow(list, label, value) {
    list.appendChild(createElement('dt', label));
    list.appendChild(createElement('dd', value));
}

function infoContent(data) {
    var container = createElement('div');
    container.className = 'info-card';
    container.appendChild(createElement('h2', data.label));

    if (data.type === 'image' && data.photo) {
        var img = createElement('img');
        img.src = data.photo;
        img.className = 'info-photo';
        img.alt = data.label;
        container.appendChild(img);
    }
    if (data.remark) {
        var remark = createElement('p', data.remark);
        remark.className = 'remark';
        container.appendChild(remark);
    }

    var details = createElement('dl');
    appendInfoRow(details, ui.latitude, String(data.lat));
    appendInfoRow(details, ui.longitude, String(data.lng));
    container.appendChild(details);

    if (data.type === 'image' && data.photo) {
        var photoButton = createElement('button', ui.downloadPhoto);
        photoButton.type = 'button';
        photoButton.className = 'btn info-download';
        photoButton.addEventListener('click', function (event) {
            event.preventDefault();
            event.stopPropagation();
            downloadUrl(data.photo, data.label + '.png');
        });
        container.appendChild(photoButton);
    }
    return container;
}
`;

const DISTANCE_WINDOW_SCRIPT = `
var map;

function initMap() {
    map = new google.maps.Map(document.getElementById('map'), {
        center: route.origin.position,
        zoom: 10,
        mapId: mapId,
        mapTypeControl: true,
        fullscreenControl: true,
        streetViewControl: true,
        clickableIcons: false
    });
    [route.origin, route.destination].forEach(function (point) {
        var marker = new google.maps.marker.AdvancedMarkerElement({
            position: point.position,
            map: map,
            title: point.label,
            gmpClickable: true
        });
        rememberMarker(marker, point === route.origin ? '#188038' : '#EA4335');
        var infoWindow = new google.maps.InfoWindow({
            content: document.createTextNode(point.label)
        });
        var openInfo = function () {
            openInfoOnMarker(infoWindow, marker);
        };
        marker.addEventListener('gmp-click', openInfo);
        marker.addEventListener('click', openInfo);
    });
    bindMapDismiss();
    bindDownloadButton();

    var request = {
        origin: route.origin.position,
        destination: route.destination.position,
        travelMode: route.travelMode
    };
    new google.maps.DirectionsService().route(request, function (result, status) {
        var panel = document.getElementById('route-panel');
        if (status !== 'OK') {
            panel.innerHTML = '<p class="status">' + ui.routeError + '</p>';
            return window.opener.postMessage({ distanceError: status }, '*');
        }

        new google.maps.DirectionsRenderer({
            map: map,
            suppressMarkers: true
        }).setDirections(result);

        var legs = result.routes[0].legs;
        var meters = legs.reduce(function (sum, leg) {
            return sum + leg.distance.value;
        }, 0);
        var distanceInKm = (meters / 1000).toFixed(2);
        var durationText = legs.reduce(function (text, leg) {
            return leg.duration && leg.duration.text ? leg.duration.text : text;
        }, '');

        panel.innerHTML =
            '<h2>' + route.origin.label + ' → ' + route.destination.label + '</h2>' +
            '<p class="status">' + ui.distancePrefix + distanceInKm + ui.distanceUnit + '</p>' +
            '<div class="route-meta"><span>' + route.travelText + '</span>' +
            (durationText ? '<span>' + durationText + '</span>' : '') +
            '</div>';
        window.opener.postMessage({ distance: distanceInKm }, '*');
    });
}
window.initMap = initMap;
`;

const stringArg = defaultValue => ({
    type: ArgumentType.STRING,
    defaultValue
});
const menuArg = (menu, defaultValue) => ({
    type: ArgumentType.STRING,
    menu,
    defaultValue
});
const menu = items => ({
    acceptReporters: true,
    items
});
const menuItem = (msgKey, value) => ({
    text: msg[msgKey][theLocale],
    value
});
const block = (opcode, args = {}, blockType = BlockType.COMMAND) => ({
    opcode,
    blockType,
    arguments: args,
    text: msg[opcode][theLocale]
});
const locationArgs = extraArgs => Object.assign({
    label: stringArg(msg.tmpLabel[theLocale]),
    lat: stringArg('24.8158753'),
    lng: stringArg('121.7289251')
}, extraArgs);

class GoogleMap {
    constructor(runtime) {
        this.runtime = runtime;
        theLocale = this._setLocale();

        // 由 recordMarker 積木累積的座標，顯示地圖或計算距離後會清空
        this.recordedMarkers = [];
        // 匯入資料時使用的欄位名稱，可由 setFieldNames 積木修改
        this.fieldNames = {
            name: 'name',
            longitude: 'longitude',
            latitude: 'latitude',
            note: 'note',
            color: 'color',
            link: 'image link'
        };
        // 圖片標記的尺寸（px），可由 setFieldNames2 積木修改
        this.imageLength = 45;
        this.imageWidth = 30;
        this.distanceKM = 0;
    }

    _setLocale() {
        return currentLocale();
    }

    getInfo() {
        theLocale = this._setLocale();

        return {
            id: 'googleMap',
            name: msg.title[theLocale],
            color1: '#525252',
            color2: '#4C5B5C',
            menuIconURI: null,
            blockIconURI: null,
            blocks: [
                block('recordMarker1', locationArgs()),
                block('recordMarker2', locationArgs({
                    color: stringArg('FFFF00')
                })),
                block('recordMarker3', locationArgs({
                    color: menuArg('selectColor', DEFAULT_COLOR)
                })),
                block('recordMarker4', locationArgs({
                    photo: stringArg('https://*')
                })),
                block('showMarker1'),
                block('calculateDistance', {
                    display: menuArg('selectDisplay', 0),
                    traffic: menuArg('selectTraffic', 'DRIVING')
                }),
                block('distance', {}, BlockType.REPORTER),
                '---',
                block('setFieldNames', {
                    name: stringArg(msg.name[theLocale]),
                    longitude: stringArg(msg.longitude[theLocale]),
                    latitude: stringArg(msg.latitude[theLocale]),
                    note: stringArg(msg.note[theLocale])
                }),
                block('setFieldNames2', {
                    length: stringArg(45),
                    width: stringArg(30)
                }),
                block('showMarker2', { data: stringArg(msg.tmpData1[theLocale]) }),
                block('showMarker3', { data: stringArg(msg.tmpData2[theLocale]) }),
                block('showMarker4', { data: stringArg(msg.tmpData3[theLocale]) })
            ],
            menus: {
                selectColor: menu(
                    Object.keys(COLORS).map(color => menuItem(color, COLORS[color]))
                ),
                selectTraffic: menu(
                    TRAVEL_MODES.map(mode => menuItem(mode.toLowerCase(), mode))
                ),
                selectDisplay: menu([
                    menuItem('open', 1),
                    menuItem('close', 0)
                ])
            }
        };
    }

    /* ---------- 逐筆記錄座標 ---------- */

    recordMarker1(args) {
        this._recordMarker(args, { type: MARKER_TYPE.DEFAULT });
    }

    recordMarker2(args) {
        if (isBlank(args.color)) {
            return console.warn(text('missingColor'));
        }
        this._recordMarker(args, {
            type: MARKER_TYPE.PIN,
            color: String(args.color)
        });
    }

    recordMarker3(args) {
        this.recordMarker2(args);
    }

    recordMarker4(args) {
        if (isBlank(args.photo)) {
            return console.warn(text('missingPhoto'));
        }
        this._recordMarker(args, {
            type: MARKER_TYPE.IMAGE,
            photo: String(args.photo)
        });
    }

    _recordMarker(args, style) {
        const lat = toNumberOrNull(args.lat);
        const lng = toNumberOrNull(args.lng);
        if (isBlank(args.label) || lat === null || lng === null) {
            return console.warn(text('missingCoordinates'));
        }
        this.recordedMarkers.push(Object.assign({
            label: String(args.label),
            lat,
            lng,
            remark: ''
        }, style));
    }

    showMarker1() {
        this._openMarkerWindow(this.recordedMarkers);
        this.recordedMarkers = [];
    }

    /* ---------- 計算兩點距離 ---------- */

    calculateDistance(args) {
        const [origin, destination] = this.recordedMarkers;
        this.recordedMarkers = [];
        if (!destination) {
            return console.warn(text('readErr'));
        }

        if (Number(args.display) === 1) {
            return this._calculateDistanceInWindow(origin, destination, args.traffic);
        }
        return this._calculateDistanceHidden(origin, destination, args.traffic);
    }

    distance() {
        return this.distanceKM;
    }

    _calculateDistanceInWindow(origin, destination, travelMode) {
        const toPoint = marker => ({
            label: marker.label,
            position: { lat: marker.lat, lng: marker.lng }
        });
        const travelText = TRAVEL_MODES.includes(travelMode) ?
            text(travelMode.toLowerCase()) : '';
        const mapWindow = this._openWindow(buildWindowHtml(
            this._distanceWindowBody(),
            {
                mapId: GOOGLE_MAP_ID,
                route: {
                    origin: toPoint(origin),
                    destination: toPoint(destination),
                    travelMode,
                    travelText
                },
                ui: Object.assign(this._downloadUi(), {
                    routeError: text('routeError'),
                    distancePrefix: text('distancePrefix'),
                    distanceUnit: text('distanceUnit')
                })
            },
            DISTANCE_WINDOW_SCRIPT
        ));
        if (!mapWindow) {
            return;
        }

        return new Promise(resolve => {
            let closedChecker = null;
            let onMessage = null;
            const finish = () => {
                window.removeEventListener('message', onMessage);
                clearInterval(closedChecker);
                resolve();
            };
            onMessage = event => {
                if (event.source !== mapWindow || !event.data) {
                    return;
                }
                if (typeof event.data.distance !== 'undefined') {
                    this.distanceKM = Number(event.data.distance);
                } else if (event.data.distanceError) {
                    console.error(`${text('distanceFailed')}${event.data.distanceError}`);
                } else {
                    return;
                }
                finish();
            };
            // 使用者在算出距離前就關閉視窗時，避免積木一直停在等待狀態
            closedChecker = setInterval(() => mapWindow.closed && finish(), 500);
            window.addEventListener('message', onMessage);
        });
    }

    _calculateDistanceHidden(origin, destination, travelMode) {
        return loadGoogleMapsApi()
            .then(maps => maps.importLibrary('routes'))
            .then(({ DirectionsService }) => new DirectionsService().route({
                origin: { lat: origin.lat, lng: origin.lng },
                destination: { lat: destination.lat, lng: destination.lng },
                travelMode
            }))
            .then(result => {
                this.distanceKM = Number(sumDistanceKm(result.routes[0].legs));
            })
            .catch(error => console.error(text('distanceFailed'), error));
    }

    /* ---------- 從 JSON 資料匯入座標 ---------- */

    setFieldNames(args) {
        Object.assign(this.fieldNames, {
            name: args.name,
            longitude: args.longitude,
            latitude: args.latitude,
            note: args.note
        });
    }

    setFieldNames2(args) {
        this.imageLength = args.length;
        this.imageWidth = args.width;
    }

    showMarker2(args) {
        this._showImportedData(args.data, MARKER_TYPE.DEFAULT);
    }

    showMarker3(args) {
        this._showImportedData(args.data, MARKER_TYPE.PIN);
    }

    showMarker4(args) {
        this._showImportedData(args.data, MARKER_TYPE.IMAGE);
    }

    _showImportedData(json, type) {
        let rows;
        try {
            rows = JSON.parse(json);
        } catch (error) {
            rows = null;
        }
        if (!Array.isArray(rows)) {
            return console.error(text('badDataFormat'));
        }

        this._openMarkerWindow(
            rows.map(row => this._parseDataRow(row, type)).filter(marker => marker)
        );
    }

    _parseDataRow(row, type) {
        if (!row || typeof row !== 'object') {
            return null;
        }
        const fields = [this.fieldNames, ZH_FIELD_NAMES, CN_FIELD_NAMES]
            .find(names => row[names.name]);
        if (!fields) {
            return null;
        }

        const lat = toNumberOrNull(row[fields.latitude]);
        const lng = toNumberOrNull(row[fields.longitude]);
        if (lat === null || lng === null) {
            return null;
        }

        const marker = {
            label: String(row[fields.name]),
            lat,
            lng,
            remark: String(row[fields.note] || ''),
            type
        };
        if (type === MARKER_TYPE.PIN) {
            const pinScale = Math.max(Number(this.imageWidth), Number(this.imageLength)) / 36;
            marker.color = String(row[fields.color] || DEFAULT_COLOR);
            marker.scale = (Number.isFinite(pinScale) && pinScale > 0) ? pinScale : 1;
        } else if (type === MARKER_TYPE.IMAGE) {
            marker.photo = String(row[fields.link] || '');
            // 沒有圖片連結時改用預設標記，避免地圖上出現破圖
            if (!marker.photo) {
                marker.type = MARKER_TYPE.DEFAULT;
            }
        }
        return marker;
    }

    /* ---------- 共用工具 ---------- */

    _openMarkerWindow(markers) {
        if (markers.length === 0) {
            return console.warn(text('noMarkers'));
        }

        const countLabel = text('placesCount').replace('[count]', markers.length);
        this._openWindow(buildWindowHtml(
            this._markerWindowBody(countLabel),
            {
                mapId: GOOGLE_MAP_ID,
                markerData: markers,
                imageSize: {
                    width: Number(this.imageWidth),
                    height: Number(this.imageLength)
                },
                ui: Object.assign(this._downloadUi(), {
                    latitude: text('latitudeLabel'),
                    longitude: text('longitudeLabel'),
                    downloadPhoto: text('downloadImage')
                })
            },
            MARKER_WINDOW_SCRIPT
        ));
    }

    _markerWindowBody(countLabel) {
        const subtitle = text('subtitleMarkers');
        const listTitle = text('listTitle');
        const searchPlaceholder = text('searchPlaceholder');
        const fitAll = text('fitAll');
        const downloadMap = text('downloadImage');
        const noResults = text('noResults');
        return `
<div class="app">
    <header class="app-header">
        <div class="brand">
            <div class="brand-mark">${this._pinIcon()}</div>
            <div>
                <h1>${text('windowTitle')}</h1>
                <p>${subtitle}</p>
            </div>
        </div>
        <div class="header-actions">
            <span class="chip">${countLabel}</span>
            <button class="btn ghost" id="fit-all" type="button">${fitAll}</button>
            <button class="btn" id="download-map" type="button">${downloadMap}</button>
        </div>
    </header>
    <div class="app-body">
        <div id="map"></div>
        <aside class="sidebar">
            <div class="sidebar-head">
                <h2>${listTitle}</h2>
                <input id="search" type="search" placeholder="${searchPlaceholder}" autocomplete="off">
            </div>
            <div id="place-list">
                <div id="empty-state" class="empty-state" hidden>${noResults}</div>
            </div>
        </aside>
    </div>
</div>`;
    }

    _distanceWindowBody() {
        const subtitle = text('subtitleRoute');
        const calculating = text('calculating');
        const downloadMap = text('downloadImage');
        return `
<div class="app">
    <header class="app-header">
        <div class="brand">
            <div class="brand-mark">${this._pinIcon()}</div>
            <div>
                <h1>${text('windowTitle')}</h1>
                <p>${subtitle}</p>
            </div>
        </div>
        <div class="header-actions">
            <button class="btn" id="download-map" type="button">${downloadMap}</button>
        </div>
    </header>
    <div class="app-body">
        <div class="map-stage">
            <div id="map"></div>
            <div class="route-card" id="route-panel">
                <p class="status">${calculating}</p>
            </div>
        </div>
    </div>
</div>`;
    }

    _downloadUi() {
        return {
            downloadFileName: text('downloadFileName'),
            downloadError: text('downloadError')
        };
    }

    _pinIcon() {
        return (
            '<svg viewBox="0 0 24 24" aria-hidden="true">' +
            '<path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5z"/>' +
            '</svg>'
        );
    }

    _openWindow(html) {
        const width = Math.max(1080, Math.floor(screen.width * 0.78));
        const height = Math.max(700, Math.floor(screen.height * 0.78));
        const features = [
            `width=${width}`,
            `height=${height}`,
            'toolbar=no',
            'scrollbars=no',
            'menubar=no',
            'location=no',
            'status=no'
        ].join(', ');
        const mapWindow = window.open('', text('windowTitle'), features);
        if (!mapWindow) {
            console.error(text('popupBlocked'));
            return null;
        }
        mapWindow.document.write(html);
        mapWindow.document.close();
        return mapWindow;
    }
}

module.exports = GoogleMap;
