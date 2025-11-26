
const apiUrlInput = document.getElementById('apiUrl');
const form = document.getElementById('formProducto');
const formCategoria = document.getElementById('formCategoria');
const formProveedor = document.getElementById('formProveedor');
const mensaje = document.getElementById('mensaje');
const loading = document.getElementById('loading');
const categoriaSelect = document.getElementById('categoriaId');
const proveedorSelect = document.getElementById('proveedorId');
const modalCategoria = document.getElementById('modalCategoria');
const modalProveedor = document.getElementById('modalProveedor');
const imagenInput = document.getElementById('imagenProducto');
const vistaPrevia = document.getElementById('vistaPrevia');
const imagenPreview = document.getElementById('imagenPreview');

// Variable para almacenar la imagen en base64
let imagenBase64 = null;

function getApiUrl() {
    return "http://localhost:8080";
}

function mostrarMensaje(texto, tipo) {
    mensaje.textContent = texto;
    mensaje.className = `mensaje ${tipo}`;
    mensaje.style.display = 'block';
            
    setTimeout(() => {
        mensaje.style.display = 'none';
    }, 5000);
}

function mostrarLoading(mostrar) {
    loading.style.display = mostrar ? 'block' : 'none';
    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = mostrar;
}

// Funciones para manejo de imagen
imagenInput.addEventListener('change', function(e) {
    const file = e.target.files[0];
    
    if (!file) {
        eliminarImagen();
        return;
    }
    
    // Validar tamaño (5MB máximo)
    if (file.size > 5 * 1024 * 1024) {
        mostrarMensaje('❌ La imagen no debe superar 5MB', 'error');
        imagenInput.value = '';
        return;
    }
    
    // Validar tipo de archivo
    const tiposPermitidos = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!tiposPermitidos.includes(file.type)) {
        mostrarMensaje('❌ Formato de imagen no permitido', 'error');
        imagenInput.value = '';
        return;
    }
    
    // Convertir a base64
    const reader = new FileReader();
    reader.onload = function(event) {
        imagenBase64 = event.target.result;
        imagenPreview.src = imagenBase64;
        vistaPrevia.style.display = 'block';
    };
    reader.onerror = function() {
        mostrarMensaje('❌ Error al cargar la imagen', 'error');
        eliminarImagen();
    };
    reader.readAsDataURL(file);
});

function eliminarImagen() {
    imagenInput.value = '';
    imagenBase64 = null;
    imagenPreview.src = '';
    vistaPrevia.style.display = 'none';
}

// Función para enviar la imagen al endpoint
async function enviarImagen(productoId) {
    if (!imagenBase64) {
        return true; // No hay imagen, continuar
    }
    
    try {
        const response = await fetch(`${getApiUrl()}/productos/imagenes`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                productoId: productoId,
                imagenBase64: imagenBase64
            })
        });
        
        if (!response.ok) {
            throw new Error('Error al subir la imagen');
        }
        
        return true;
    } catch (error) {
        console.error('Error al enviar imagen:', error);
        throw error;
    }
}

// Funciones Modal Categoría
function abrirModalCategoria() {
    modalCategoria.classList.add('active');
}

function cerrarModalCategoria() {
    modalCategoria.classList.remove('active');
    formCategoria.reset();
}

// Funciones Modal Proveedor
function abrirModalProveedor() {
    modalProveedor.classList.add('active');
}

function cerrarModalProveedor() {
    modalProveedor.classList.remove('active');
    formProveedor.reset();
}

// Cerrar modal al hacer clic fuera
window.onclick = function(event) {
    if (event.target === modalCategoria) {
        cerrarModalCategoria();
    }
    if (event.target === modalProveedor) {
        cerrarModalProveedor();
    }
}

async function cargarCategorias() {
    try {
        const response = await fetch(`${getApiUrl()}/categorias`);
        if (!response.ok) throw new Error('Error al cargar categorías');
                
        const categorias = await response.json();
        const valorActual = categoriaSelect.value;
        categoriaSelect.innerHTML = '<option value="">Seleccione una categoría</option>';
                
        categorias.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat.id;
            option.textContent = cat.nombre || `Categoría ${cat.id}`;
            categoriaSelect.appendChild(option);
        });

        if (valorActual) {
            categoriaSelect.value = valorActual;
        }
    } catch (error) {
        console.error('Error:', error);
        mostrarMensaje('Error al cargar las categorías', 'error');
    }
}

async function cargarProveedores() {
    try {
        const response = await fetch(`${getApiUrl()}/provedores`);
        if (!response.ok) throw new Error('Error al cargar proveedores');
        
        const proveedores = await response.json();
        const valorActual = proveedorSelect.value;
        proveedorSelect.innerHTML = '<option value="">Seleccione un proveedor</option>';
        
        proveedores.forEach(prov => {
            const option = document.createElement('option');
            option.value = prov.id;
            option.textContent = prov.nombre || `Proveedor ${prov.id}`;
            proveedorSelect.appendChild(option);
        });

        if (valorActual) {
            proveedorSelect.value = valorActual;
        }
    } catch (error) {
        console.error('Error:', error);
        mostrarMensaje('Error al cargar los proveedores', 'error');
    }
}

// Submit Categoría
formCategoria.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const categoria = {
        nombre: document.getElementById('categoriaNombre').value,
        descripcion: document.getElementById('categoriaDescripcion').value
    };

    try {
        const response = await fetch(`${getApiUrl()}/categorias`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(categoria)
        });

        if (response.ok) {
            mostrarMensaje('✅ Categoría registrada exitosamente', 'exito');
            await cargarCategorias();
            cerrarModalCategoria();
        } else {
            throw new Error('Error en el registro');
        }
    } catch (error) {
        console.error('Error:', error);
        mostrarMensaje('❌ Error al registrar la categoría', 'error');
    }
});

// Submit Proveedor
formProveedor.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const proveedor = {
        nombre: document.getElementById('proveedorNombre').value,
        direccion: document.getElementById('proveedorDireccion').value,
        email: document.getElementById('proveedorEmail').value,
        telefono: document.getElementById('proveedorTelefono').value
    };

    try {
        const response = await fetch(`${getApiUrl()}/provedores`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(proveedor)
        });

        if (response.ok) {
            mostrarMensaje('✅ Proveedor registrado exitosamente', 'exito');
            await cargarProveedores();
            cerrarModalProveedor();
        } else {
            throw new Error('Error en el registro');
        }
    } catch (error) {
        console.error('Error:', error);
        mostrarMensaje('❌ Error al registrar el proveedor', 'error');
    }
});

// Submit Producto (modificado para incluir imagen)
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const producto = {
        nombre: document.getElementById('nombre').value,
        descripcion: document.getElementById('descripcion').value,
        precio_compra: parseFloat(document.getElementById('precio').value),
        cantidad: parseInt(document.getElementById('stock').value),
        categorias: [{
            id: parseInt(document.getElementById('categoriaId').value)
        }],
        proveedor: {
            id: parseInt(document.getElementById('proveedorId').value)
        }
    };

    mostrarLoading(true);

    try {
        // 1. Primero registrar el producto
        console.log('Registrando producto:', producto);
        const response = await fetch(`${getApiUrl()}/productos`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(producto)
        });

        console.log(await response)
        if (!response.ok) {
            throw new Error('Error en el registro del producto');
        }
        const productoRegistrado = await response.json();
        console.log(productoRegistrado);
        
        // 2. Si hay imagen, enviarla
        if (imagenBase64) {
            try {
                await enviarImagen(productoRegistrado.id);
                mostrarMensaje('✅ Producto e imagen registrados exitosamente', 'exito');
            } catch (errorImagen) {
                mostrarMensaje('⚠️ Producto registrado, pero hubo un error al subir la imagen', 'error');
            }
        } else {
            mostrarMensaje('✅ Producto registrado exitosamente', 'exito');
        }
        
        // Limpiar formulario
        form.reset();
        eliminarImagen();
        
    } catch (error) {
        console.log(error);
        mostrarMensaje('❌ Error al registrar el producto. Verifique la conexión con la API.', 'error');
    } finally {
        mostrarLoading(false);
    }
});

window.addEventListener('load', () => {
    cargarCategorias();
    cargarProveedores();
});