# Jardín mágico para Lizyn 🌷

Sitio estático con jardín animado, muñequita ilustrada en CSS, canasta con 12 uvas, deseos guardados en Firebase Firestore y un panel administrativo protegido por custom claims.

## Archivos
- `index.html`: página principal.
- `styles.css`: diseño y animaciones.
- `app.js`: uvas, modales y guardado/lectura de deseos.
- `firebase-config.js`: configuración web de Firebase (debes completarla).
- `firestore.rules`: reglas propuestas para esta estructura.
- `admin.html` / `admin.js`: panel de lectura para administradores con custom claim.

## Configurar Firebase
1. En Firebase Console, abre tu proyecto y entra a **Authentication > Sign-in method**. Activa **Anonymous**.
2. En **Firestore Database**, crea la base de datos.
3. En configuración del proyecto > Tus apps > SDK setup, copia la configuración de la app web y reemplaza los valores `PEGA_...` de `firebase-config.js`.
4. En Firestore > Rules, publica el contenido de `firestore.rules`.
5. La página crea una sesión anónima y guarda los deseos en `participants/{uid}/wishes/{1..12}`.

## Importante sobre el panel admin
El panel no habilita ni crea administradores por sí solo. Para que pueda leer todos los deseos, una cuenta debe iniciar sesión con un proveedor de autenticación real y un entorno confiable (por ejemplo Cloud Functions/Admin SDK) debe asignarle el custom claim `admin: true`. **Nunca pongas una clave privada de service account ni credenciales de administrador en estos archivos públicos.** Hasta que eso esté configurado, el panel mostrará acceso denegado.

## Publicar con GitHub Pages
1. Sube todos los archivos a la raíz del repositorio.
2. En GitHub abre Settings > Pages.
3. En Build and deployment selecciona Deploy from a branch, branch `main`, folder `/ (root)`, y guarda.
4. Abre la URL de GitHub Pages cuando termine el despliegue.

## Nota de compatibilidad
Esta plantilla define una estructura Firestore nueva y limpia. Si quieres conservar datos o un panel Firebase anterior, hay que adaptar la ruta y las reglas a tu proyecto actual antes de publicar.