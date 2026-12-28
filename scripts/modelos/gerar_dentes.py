"""Gera a geometria 3D do site (dentes, implante, gengiva e alinhador).

Cada peça é uma função implícita amostrada numa grade e convertida em malha
por marching cubes. Não há modelo de terceiros: tudo sai deste arquivo.

Uso:
    pip install numpy scipy scikit-image trimesh fast-simplification
    scripts/modelos/gerar.sh

Cores de vértice: R = cavidade (0 sulco, 1 exposto), G = espessura local.
"""

import sys

import fast_simplification
import numpy as np
import trimesh
from scipy.ndimage import gaussian_filter, map_coordinates
from skimage.measure import marching_cubes


def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b * (1 - h) + a * h - k * h * (1 - h)


def smax(a, b, k):
    return -smin(-a, -b, k)


def curva(y, pontos):
    """Interpolação suave (Catmull-Rom monotônica) por pontos (y, valor)."""
    from scipy.interpolate import PchipInterpolator

    ys, vs = zip(*pontos)
    return PchipInterpolator(ys, vs)(np.clip(y, ys[0], ys[-1]))


def malha(f, minimo, maximo, passo, faces, suavizar=1.0):
    eixos = [np.arange(a, b + passo, passo) for a, b in zip(minimo, maximo)]
    x, y, z = np.meshgrid(*eixos, indexing='ij')
    campo = f(x, y, z).astype(np.float32)
    if suavizar:
        campo = gaussian_filter(campo, suavizar)
    v, t, _, _ = marching_cubes(campo, 0)
    if len(t) > faces:
        v, t = fast_simplification.simplify(
            v.astype(np.float32), t.astype(np.int32), target_count=faces
        )
    grad = np.stack(np.gradient(campo), 0)
    n = np.stack([map_coordinates(g, v.T, order=1) for g in grad], 1)
    n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
    dentro = (campo < 0).astype(np.float32)
    perto = map_coordinates(gaussian_filter(dentro, 0.045 / passo), v.T, order=1)
    longe = map_coordinates(gaussian_filter(dentro, 0.16 / passo), v.T, order=1)
    cavidade = np.clip(1 - (perto - 0.46) * 4.2, 0, 1)
    espessura = np.clip(longe * 1.7, 0, 1)
    cor = np.stack([cavidade, espessura, np.zeros_like(longe), np.ones_like(longe)], 1)
    v = v * passo + np.array(minimo)
    # marching_cubes orienta pelo gradiente; garante faces para fora
    fn = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
    if np.mean(np.sum(fn * n[t[:, 0]], 1)) < 0:
        t = t[:, ::-1]
    return trimesh.Trimesh(
        v, t, vertex_normals=n, vertex_colors=(cor * 255).astype(np.uint8), process=False
    )


# --- Molar -----------------------------------------------------------------

CUSPIDES = [(-0.31, 0.27, 0.19), (0.1, 0.31, 0.18), (0.41, 0.12, 0.12), (-0.28, -0.29, 0.22), (0.25, -0.29, 0.2)]


def coroa_molar(x, y, z):
    ang = np.arctan2(z, x)
    a = curva(y, [(-0.3, 0.44), (0, 0.5), (0.25, 0.6), (0.5, 0.655), (0.75, 0.63), (1.1, 0.53)])
    b = curva(y, [(-0.3, 0.38), (0, 0.44), (0.25, 0.545), (0.5, 0.585), (0.75, 0.53), (1.1, 0.42)])
    n = curva(y, [(-0.3, 2.2), (0.2, 2.6), (0.6, 3.1), (1.1, 3.0)])
    r = ((np.abs(x) / a) ** n + (np.abs(z) / b) ** n) ** (1 / n)
    lado = (r - 1) * np.minimum(a, b)
    alto = np.clip((y - 0.3) / 0.6, 0, 1)
    for alvo, prof, larg in [(1.72, 0.06, 0.13), (0.72, 0.035, 0.11), (-1.6, 0.055, 0.12)]:
        d = np.angle(np.exp(1j * (ang - alvo)))
        lado += prof * alto * np.exp(-((d / larg) ** 2))
    topo = np.full_like(x, 0.78)
    for cx, cz, h in CUSPIDES:
        topo += h * np.exp(-(((x - cx) ** 2 + (z - cz) ** 2) / 0.034))
    ziguezague = 0.035 * np.sin(x * 9)
    topo -= 0.09 * np.exp(-(((z - ziguezague) / 0.05) ** 2)) * np.exp(-((x / 0.42) ** 4))
    for cx, sinal in [(-0.08, 1), (0.3, 1), (-0.02, -1)]:
        ramo = np.exp(-(((x - cx - 0.12 * z) / 0.042) ** 2)) / (1 + np.exp(-sinal * z * 40))
        topo -= 0.075 * ramo * np.exp(-((z / 0.5) ** 4))
    topo -= 0.06 * np.exp(-((x**2 + z**2) / 0.03))
    return smax(lado, (y - topo) * 0.75, 0.13)


def colo(x, z):
    """Linha entre coroa e raiz: sobe nas laterais como no dente real."""
    return 0.02 + 0.07 * (x / 0.5) ** 2 - 0.05 * (z / 0.45) ** 2


def raizes_molar(x, y, z):
    f = None
    for s, comp in [(-1, 1.45), (1, 1.36)]:
        t = np.clip(-y / comp, 0, 1)
        cx = s * (0.25 + 0.15 * np.sin(t * 2.3)) - 0.09 * t**2
        rx = 0.235 * (1 - t) ** 0.62 + 0.035
        rz = 0.37 * (1 - t) ** 0.55 + 0.035
        r = np.sqrt(((x - cx) / rx) ** 2 + ((z + 0.05 * t) / rz) ** 2)
        d = (r - 1) * np.minimum(rx, rz)
        d += 0.028 * np.exp(-((z / 0.09) ** 2)) * (1 - t)
        d = smax(d, -y - comp, 0.08)
        f = d if f is None else smin(f, d, 0.1)
    tronco = np.sqrt((x / 0.485) ** 2 + (z / 0.425) ** 2)
    tronco = smax((tronco - 1) * 0.42, -y - 0.3, 0.12)
    return smin(f, tronco, 0.12)


def coroa(x, y, z):
    return smax(coroa_molar(x, y, z), colo(x, z) - y, 0.035)


def raiz(x, y, z):
    return smax(raizes_molar(x, y, z), y - colo(x, z) - 0.02, 0.03)


# --- Implante --------------------------------------------------------------


def parafuso(x, y, z):
    r = np.sqrt(x**2 + z**2)
    ang = np.arctan2(z, x) / (2 * np.pi)
    nucleo = curva(y, [(-1.5, 0.11), (-1.2, 0.165), (-0.6, 0.2), (0, 0.235)])
    fase = np.mod(y / 0.125 - ang, 1)
    dente = np.clip(1 - np.abs(fase - 0.5) * 2.7, 0, 0.62) / 0.62
    prof = 0.078 * np.clip(-(y + 0.16) / 0.12, 0, 1) * np.clip((y + 1.5) / 0.3, 0.2, 1)
    f = (r - nucleo - dente * prof) * 0.7
    return smax(f, np.maximum(y, -y - 1.5), 0.03)


def pilar(x, y, z):
    r = np.sqrt(x**2 + z**2)
    perfil = curva(y, [(-0.16, 0.13), (-0.02, 0.15), (0.0, 0.225), (0.1, 0.3), (0.17, 0.31), (0.21, 0.255), (0.6, 0.19)])
    f = (r - perfil) * 0.75
    f = smax(f, np.maximum(y - 0.6, -y - 0.16), 0.03)
    furo = np.maximum(r - 0.075, 0.42 - y)
    f = smax(f, -furo, 0.015)
    chanfro = x - 0.15 - 2 * np.clip(0.23 - y, 0, 1)
    return smax(f, chanfro, 0.02)


# --- Dentes da arcada (borda para baixo, raiz para cima) --------------------
# largura, altura, espessura, estreitamento no colo, ponta da borda, raiz

DENTES = {
    'central': dict(l=0.88, h=1.08, e=0.68, colo=0.72, ponta=0.0, raiz=1.05),
    'lateral': dict(l=0.69, h=0.95, e=0.6, colo=0.74, ponta=0.05, raiz=1.0),
    'canino': dict(l=0.78, h=1.04, e=0.76, colo=0.74, ponta=0.42, raiz=1.15),
    'premolar': dict(l=0.71, h=0.86, e=0.92, colo=0.78, ponta=0.36, raiz=0.95),
    'premolar2': dict(l=0.69, h=0.8, e=0.92, colo=0.8, ponta=0.28, raiz=0.95),
}


def dente(x, y, z, l, h, e, colo, ponta, raiz):
    posterior = e > 0.85
    t = y / h
    w = 0.5 * l * curva(t, [(-0.1, 0.93), (0.12, 0.98), (0.3, 1.0), (0.6, 0.93), (1.0, colo), (1.25, colo * 0.92)])
    s = np.clip((y - h) / raiz, 0, 1)
    w = w * (1 - s) ** 0.6 + 0.03
    # face vestibular convexa, face lingual côncava
    frente = e * curva(t, [(-0.1, 0.1), (0.2, 0.25), (0.5, 0.39), (0.8, 0.455), (1.0, 0.44), (1.25, 0.4)])
    if posterior:
        tras = -e * curva(t, [(-0.1, 0.12), (0.15, 0.3), (0.5, 0.47), (0.8, 0.5), (1.0, 0.45), (1.25, 0.4)])
    else:
        tras = -e * curva(t, [(-0.1, -0.0), (0.2, 0.02), (0.45, 0.13), (0.75, 0.42), (1.0, 0.43), (1.25, 0.4)])
    frente = frente * (1 - s) ** 0.6 + 0.02
    tras = tras * (1 - s) ** 0.6 - 0.02
    centro, prof = (frente + tras) / 2, (frente - tras) / 2
    n = curva(t, [(-0.1, 3.4), (0.5, 2.9), (1.0, 2.25), (1.3, 2.0)])
    u = np.abs(x) / w
    # a face da frente é mais chata que a de trás
    lobos = 0.007 * np.cos(x / l * 13.5) * np.clip(1 - t, 0, 1) * (t < 1)
    v = np.abs(z - centro - np.where(z > centro, lobos, 0)) / prof
    f = ((u**n + v**n) ** (1 / n) - 1) * np.minimum(w, np.maximum(prof, 0.1))
    borda = ponta * np.sqrt(x**2 + 0.004) - ponta * 0.06
    if posterior:
        borda = borda + 0.2 * np.clip(-z, 0, 1) + 0.12 * np.exp(-((z / 0.12) ** 2))
    borda = borda + 0.06 * (np.abs(x) / (l * 0.5)) ** 5
    f = smax(f, (borda - y) * 0.9, 0.09)
    return smax(f, y - h - raiz, 0.12)


def faceta(x, y, z):
    """Lente de contato: casca fina sobre a face da frente do incisivo."""
    p = DENTES['central']
    d = dente(x, y, z, **p)
    casca = smax(d - 0.045, -(d + 0.02), 0.008)
    recorte = smax(0.06 + 0.1 * (np.abs(x) / 0.44) ** 2 - z, y - (p['h'] - 0.06 - 0.3 * x**2), 0.05)
    return smax(casca, recorte, 0.02)


# --- Arcada ----------------------------------------------------------------

ORDEM = ['central', 'lateral', 'canino', 'premolar', 'premolar2']


def posicoes():
    """Distribui os dentes por comprimento de arco numa elipse (lado direito)."""
    A, B = 2.12, 2.65
    th = np.linspace(0, np.pi / 2, 4000)
    px, pz = A * np.sin(th), B * np.cos(th) - B
    arco = np.concatenate([[0], np.cumsum(np.hypot(np.diff(px), np.diff(pz)))])
    saida, s = [], 0
    for nome in ORDEM:
        l = DENTES[nome]['l'] * 0.985
        i = np.searchsorted(arco, s + l / 2)
        giro = np.arctan2(-(pz[i + 1] - pz[i]), px[i + 1] - px[i])
        saida.append((nome, px[i], pz[i], giro))
        s += l
    return saida


def arcada(x, y, z):
    x = np.abs(x)
    f = np.full_like(x, 9.0)
    for nome, px, pz, g in posicoes():
        dx, dz = x - px, z - pz
        lx = dx * np.cos(g) - dz * np.sin(g)
        lz = dx * np.sin(g) + dz * np.cos(g)
        f = np.minimum(f, dente(lx, y, lz, **DENTES[nome]))
    return f


def distancia(f, passo):
    """Converte o campo aproximado em distância real (para offsets uniformes)."""
    from scipy.ndimage import distance_transform_edt as edt

    d = (edt(f > 0) - edt(f <= 0)) * passo
    return gaussian_filter(d, 1.0)


def alinhador(x, y, z):
    passo = x[1, 0, 0] - x[0, 0, 0]
    d = distancia(arcada(x, y, z), passo)
    d = gaussian_filter(d, 1.6)
    casca = np.maximum(d - 0.085, 0.03 - d)
    margem = 0.93 + 0.03 * np.cos(np.abs(x) * 7)
    return smax(casca, y - margem, 0.03)


def gengiva(x, y, z):
    from scipy.spatial import cKDTree

    ax = np.abs(x)
    # corpo: tubo ao longo da elipse da arcada
    th = np.linspace(-0.3, np.pi / 2 + 0.12, 900)
    linha = np.stack([2.12 * np.sin(th), 2.65 * np.cos(th) - 2.65 - 0.06], 1)
    plano = np.stack([ax[:, 0, :].ravel(), z[:, 0, :].ravel()], 1)
    dist = cKDTree(linha).query(plano)[0].reshape(ax[:, 0, :].shape)[:, None, :]
    esp = 0.4 + 0.06 * np.clip((y - 0.9) / 0.6, 0, 1)
    corpo = np.broadcast_to(dist, x.shape) - esp
    # margem festonada: sobe no meio de cada dente e desce na papila
    base = np.full_like(x, 9.0)
    for nome, px, pz, g in posicoes():
        p = DENTES[nome]
        dx, dz = ax - px, z - pz
        lx = dx * np.cos(g) - dz * np.sin(g)
        lz = dx * np.sin(g) + dz * np.cos(g)
        u = np.clip(np.abs(lx) / (p['l'] * 0.5), 0, 1.6)
        local = p['h'] - 0.12 - 0.36 * np.clip(u, 0, 1.12) ** 2.6 + np.clip(u - 1.12, 0, 1) * 6
        base = np.minimum(base, local + np.clip(np.abs(lz) - 0.6, 0, 1) * 6)
        # relevo suave da raiz sob a gengiva
        corpo = corpo - 0.03 * np.exp(-((lx / (p['l'] * 0.3)) ** 2)) * (np.abs(lz) < 0.8)
    f = smax(corpo, base - y, 0.16)
    return smax(f, y - 1.72, 0.3)


def main(saida):
    cena = trimesh.Scene()

    def add(nome, m):
        print(f'{nome:12s} v={len(m.vertices):6d} f={len(m.faces):6d}', flush=True)
        cena.add_geometry(m, node_name=nome, geom_name=nome)

    add('coroa', malha(coroa, (-0.8, -0.15, -0.75), (0.8, 1.15, 0.75), 0.0095, 20000))
    add('raiz', malha(raiz, (-0.75, -1.6, -0.6), (0.75, 0.25, 0.6), 0.013, 9000))
    add('parafuso', malha(parafuso, (-0.36, -1.56, -0.36), (0.36, 0.06, 0.36), 0.0065, 18000, 0.7))
    add('pilar', malha(pilar, (-0.36, -0.22, -0.36), (0.36, 0.66, 0.36), 0.0075, 6000, 0.7))
    for nome, p in DENTES.items():
        topo = p['h'] + p['raiz'] + 0.08
        faces = 12000 if nome == 'central' else 5500
        passo = 0.011 if nome == 'central' else 0.014
        add(nome, malha(lambda x, y, z: dente(x, y, z, **p), (-0.55, -0.12, -0.6), (0.55, topo, 0.6), passo, faces))
    add('faceta', malha(faceta, (-0.55, -0.12, -0.1), (0.55, 1.15, 0.5), 0.0065, 9000, 0.6))
    add('alinhador', malha(alinhador, (-2.75, -0.2, -3.1), (2.75, 1.15, 0.6), 0.02, 24000, 0.8))
    add('gengiva', malha(gengiva, (-2.9, 0.3, -3.2), (2.9, 2.2, 0.75), 0.022, 16000, 2.0))

    print('ARCADA =', [(n, round(float(a), 3), round(float(b), 3), round(float(g), 3)) for n, a, b, g in posicoes()])
    cena.export(saida)


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'dentes.glb')
