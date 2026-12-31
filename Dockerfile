FROM nginx:1.27-alpine

# Remove default nginx config and add Cloud Run-ready config
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy static profile site
COPY index.html /usr/share/nginx/html/
COPY styles.css /usr/share/nginx/html/
COPY script.js /usr/share/nginx/html/
COPY assets/ /usr/share/nginx/html/assets/

# Cloud Run expects traffic on port 8080 by default
EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]
