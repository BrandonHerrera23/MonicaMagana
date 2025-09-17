// script.js
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm'

// 🔑 Configuración de Supabase (pon tus datos reales)
const SUPABASE_URL = "https://liixggvoutsznusrqdgi.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxpaXhnZ3ZvdXRzem51c3JxZGdpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY0MTgwMzMsImV4cCI6MjA3MTk5NDAzM30.6kNgU-st-L0KTaFLZPhSKidgzshZHJ4MXhP1q8pIeR4";
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Obtener datos de la tabla
async function obtenerDatos() {
    const { data, error } = await supabase
        .from('alcaldesa_mujer')
        .select('*');

    if (error) {
        console.error("❌ Error al obtener datos:", error);
        return null;
    }

    console.log("✅ Datos obtenidos:", data);
    return data;
}

// Procesar totales
async function procesarDatos() {
    const datos = await obtenerDatos();
    if (!datos) return null;

    const totales = datos.reduce((acc, fila) => {
        acc.si += fila.si || 0;
        acc.no += fila.no || 0;
        acc.indiferente += fila.indiferente || 0;
        acc.nsnc += fila.nsnc || 0;
        return acc;    
    }, { si:0, no:0, indiferente:0, nsnc:0 });

    console.log("📊 Totales:", totales);
    return totales;
}

// Generar gráficas
async function generarGraficas() {
    const totales = await procesarDatos();
    if (!totales) return;

    const labels = ["Sí", "No", "Indiferente", "NS/NC"];
    const valores = [totales.si, totales.no, totales.indiferente, totales.nsnc];

    // Pastel
    const ctxPie = document.getElementById('graficaPastel').getContext('2d');
    new Chart(ctxPie, {
        type: 'pie',
        data: { labels, datasets: [{ data: valores, backgroundColor: ['#4CAF50','#F44336','#FFC107','#9E9E9E'] }] },
        options: {
            plugins: {
                tooltip: {
                    callbacks: {
                        label: function(context){
                            const total = context.dataset.data.reduce((a,b)=>a+b,0);
                            const value = context.raw;
                            return `${context.label}: ${value} (${((value/total)*100).toFixed(1)}%)`;
                        }
                    }
                }
            }
        }
    });

    // Barras
    const ctxBar = document.getElementById('graficaBarras').getContext('2d');
    new Chart(ctxBar, {
        type: 'bar',
        data: { labels, datasets: [{ label:'Respuestas', data: valores, backgroundColor: ['#4CAF50','#F44336','#FFC107','#9E9E9E'] }] },
        options: {
            responsive:true,
            plugins: { legend:{ display:false } },
            scales: { y:{ beginAtZero:true } }
        }
    });
}

// Ejecutar al cargar
generarGraficas();
