package com.caremao.storemanager.config;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.List;

import org.springdoc.core.utils.SpringDocUtils;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.Resource;
import org.springframework.web.method.support.HandlerMethodArgumentResolver;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.web.servlet.resource.PathResourceResolver;
import org.springframework.web.servlet.resource.ResourceTransformerChain;
import org.springframework.web.servlet.resource.TransformedResource;

import com.caremao.storemanager.admin.Admin;
import com.caremao.storemanager.admin.AdminArgumentResolver;
import com.caremao.storemanager.auth.Actor;
import com.caremao.storemanager.auth.ActorArgumentResolver;
import com.caremao.storemanager.web.BasePath;

import jakarta.servlet.http.HttpServletRequest;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    static {
        // Actor y Admin salen de la sesión, no de la petición: que no aparezcan en el OpenAPI.
        SpringDocUtils.getConfig().addRequestWrapperToIgnore(Actor.class, Admin.class);
    }

    private final AdminArgumentResolver adminResolver;

    public WebConfig(AdminArgumentResolver adminResolver) {
        this.adminResolver = adminResolver;
    }

    @Override
    public void addArgumentResolvers(List<HandlerMethodArgumentResolver> resolvers) {
        resolvers.add(new ActorArgumentResolver());
        resolvers.add(adminResolver);
    }

    /** Sirve la SPA compilada; cualquier ruta que no sea un archivo ni la API cae en index.html. */
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/**")
                .addResourceLocations("classpath:/static/")
                // Sin caché: el index.html depende de la ruta por la que se pide.
                .resourceChain(false)
                .addResolver(new PathResourceResolver() {
                    @Override
                    protected Resource getResource(String resourcePath, Resource location) throws IOException {
                        Resource requested = location.createRelative(resourcePath);
                        if (requested.exists() && requested.isReadable()) {
                            return requested;
                        }
                        if (resourcePath.startsWith("api/") || resourcePath.equals("actuator")
                                || resourcePath.startsWith("actuator/")) {
                            return null;
                        }
                        Resource index = location.createRelative("index.html");
                        return index.exists() ? index : null;
                    }
                })
                .addTransformer(WebConfig::withBasePath);
    }

    /** Las rutas de la SPA son relativas a {@code <base>}: detrás de un prefijo hay que decírselo. */
    private static Resource withBasePath(HttpServletRequest request, Resource resource, ResourceTransformerChain chain)
            throws IOException {
        Resource result = chain.transform(request, resource);
        String basePath = BasePath.of(request);
        if (basePath.isEmpty() || !"index.html".equals(resource.getFilename())) {
            return result;
        }
        String html = result.getContentAsString(StandardCharsets.UTF_8)
                .replace("<base href=\"/\"", "<base href=\"" + basePath + "/\"");
        return new TransformedResource(result, html.getBytes(StandardCharsets.UTF_8));
    }
}
