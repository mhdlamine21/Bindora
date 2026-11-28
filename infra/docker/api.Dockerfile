FROM php:8.6-cli

# dependances systeme necessaires aux extensions php de laravel
RUN apt-get update && apt-get install -y \
    git \
    unzip \
    libzip-dev \
    libonig-dev \
    default-mysql-client \
    && pecl install redis \
    && docker-php-ext-enable redis \
    && docker-php-ext-install pdo_mysql zip mbstring \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

COPY composer.json composer.lock* ./

# composer install se fait ici, au moment du build, quand le conteneur
# a un acces reseau normal a packagist, contrairement au bac a sable de conception
RUN composer install --no-scripts --no-interaction --prefer-dist || true

COPY . .

EXPOSE 8000

# artisan serve suffit pour le developpement local, un vrai serveur
# nginx/php-fpm est utilise en production, voir docs/deployment
CMD ["php", "artisan", "serve", "--host=0.0.0.0", "--port=8000"]
