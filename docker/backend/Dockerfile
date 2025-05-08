# Usa un'immagine base ufficiale di Node.js
FROM node:16

# Imposta la directory di lavoro all'interno del container
WORKDIR /geocontrol

# Copia i file package.json e package-lock.json
COPY package*.json ./

# Installa le dipendenze
RUN npm install

# Copia il resto del codice sorgente
COPY . .

# Espone la porta su cui il backend ascolta
EXPOSE 5000

# Comando per avviare l'applicazione
CMD ["sh", "-c", "node docker\db\init.sql && npm start"]

