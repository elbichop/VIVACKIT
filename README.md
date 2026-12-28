# VIVAC KIT 1.0

Aplicación PWA móvil para preparar vivacs, organizar el inventario de material, consultar guías de campo y mantener un diario privado de aventuras.

## Ejecutar localmente

```bash
cd vivac-kit
python3 -m http.server 4173
```

Abre `http://localhost:4173`.

## Datos y privacidad

El inventario y el diario se almacenan localmente en IndexedDB. Las fotografías se guardan como datos del dispositivo. No hay cuentas ni seguimiento. Borrar los datos del navegador elimina el cuaderno guardado.

## GitHub Pages

Desde la raíz del repositorio, configura Pages en **Settings > Pages** con `Deploy from a branch`, rama `main` y carpeta `/ (root)`. Las rutas usan enlaces relativos para funcionar bajo una subruta.
