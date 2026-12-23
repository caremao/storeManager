package com.caremao.storemanager.web;

import java.util.regex.Pattern;

import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import jakarta.servlet.http.HttpServletRequest;

/**
 * Ruta bajo la que el navegador ve la app: vacía en la raíz o, p. ej., {@code /tienda} detrás del
 * catálogo de rol. El proxy quita ese prefijo del pedido y lo informa en {@code X-Forwarded-Prefix},
 * así que las rutas del servidor no cambian y la misma instancia atiende las dos direcciones.
 *
 * <p>Un cliente que mande la cabecera por su cuenta solo cambia sus propias respuestas. Acaba en el
 * HTML y en la ruta de las cookies, por eso solo se acepta un formato estrecho.
 */
public final class BasePath {

    public static final String HEADER = "X-Forwarded-Prefix";

    private static final Pattern VALID = Pattern.compile("(/[a-z0-9-]{1,40}){1,3}");

    private BasePath() {
    }

    /** Sin barra final; vacía si la app está en la raíz. */
    public static String of(HttpServletRequest request) {
        String prefix = request.getHeader(HEADER);
        return prefix != null && VALID.matcher(prefix).matches() ? prefix : "";
    }

    /** La del pedido en curso; vacía fuera de un pedido. */
    public static String current() {
        return RequestContextHolder.getRequestAttributes() instanceof ServletRequestAttributes attributes
                ? of(attributes.getRequest())
                : "";
    }
}
