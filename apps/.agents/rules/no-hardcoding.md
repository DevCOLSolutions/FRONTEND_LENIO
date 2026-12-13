---
description: Regla de oro contra el hardcoding en cualquier parte del código
---

# Cero Hardcoding en el Código

1. **Nunca quemar (hardcodear) información en el código**:
   - No crear datos ficticios, rangos numéricos arbitrarios, fechas inventadas ni listas quemadas.
   - Si no sabes de dónde proviene una información o no está disponible en la API/modelo actual, **PREGUNTA SIEMPRE AL USUARIO DE DÓNDE SACARLA**.

2. **Consumo de Fuentes Reales**:
   - Toda configuración (escalas, desempeños, periodos, ponderaciones) debe venir directamente de los endpoints de la API (por ejemplo `useClassGradingSetup`), o del estado de la base de datos.

3. **Presentación vs Datos**:
   - La precisión decimal (`decimalPlaces`) solo debe aplicar formato de visualización (`.toFixed(decimalPlaces)`) sobre los valores reales de la clase.
