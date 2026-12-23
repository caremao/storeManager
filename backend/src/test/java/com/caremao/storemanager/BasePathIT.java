package com.caremao.storemanager;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.Test;
import org.springframework.test.context.TestPropertySource;

import com.caremao.storemanager.support.ApiClient;
import com.caremao.storemanager.support.ApiClient.Response;
import com.caremao.storemanager.support.IntegrationTest;

/** La misma instancia en la raíz y detrás de un proxy que quita /tienda y manda X-Forwarded-Prefix. */
@TestPropertySource(properties = "app.admin-key=clave-de-prueba-larga")
class BasePathIT extends IntegrationTest {

    private static final Map<String, String> BEHIND_CATALOG = Map.of("X-Forwarded-Prefix", "/tienda");

    @Test
    void indexCarriesTheBaseOfEachAddress() {
        for (String path : new String[] { "/", "/join", "/gm/mesa" }) {
            // Alternadas: una respuesta no puede quedar guardada para la otra dirección.
            assertThat(page(path, Map.of()).body()).as(path).contains("<base href=\"/\"");
            assertThat(page(path, BEHIND_CATALOG).body()).as(path).contains("<base href=\"/tienda/\"");
            assertThat(page(path, Map.of()).body()).as(path).contains("<base href=\"/\"");
        }
    }

    @Test
    void invalidPrefixesAreIgnored() {
        for (String prefix : new String[] { "/\"><script>", "//evil.example", "/tienda/", "tienda", "/a;Domain=x", "/../x" }) {
            assertThat(page("/", Map.of("X-Forwarded-Prefix", prefix)).body()).as(prefix).contains("<base href=\"/\"");
        }
    }

    @Test
    void sessionCookieStaysUnderThePrefixAndReplacesTheRootOne() {
        ApiClient gm = newGm();
        String[] character = createCharacter(gm, "Ther", 10);
        ApiClient player = browser();
        Response join = player.send("POST", "/api/join", Map.of("token", character[1]), BEHIND_CATALOG);
        assertThat(cookies(join)).hasSize(2);
        assertThat(cookies(join).get(0)).contains("sm_session=", "Path=/tienda/;", "HttpOnly").doesNotContain("Max-Age=0");
        assertThat(cookies(join).get(1)).contains("sm_session=;", "Path=/;", "Max-Age=0");

        Response logout = gm.send("POST", "/api/logout", null, BEHIND_CATALOG);
        assertThat(cookies(logout)).hasSize(2).allMatch(c -> c.contains("Max-Age=0"));
        assertThat(cookies(logout).get(0)).contains("Path=/tienda/;");
    }

    @Test
    void sessionCookieAtTheRootDoesNotChange() {
        String[] character = createCharacter(newGm(), "Maui", 10);
        Response join = browser().post("/api/join", Map.of("token", character[1]));
        assertThat(cookies(join)).singleElement().asString().contains("Path=/;").doesNotContain("Max-Age=0");
    }

    @Test
    void adminCookieOnlyTravelsToItsApiUnderThePrefix() {
        Response login = browser().send("POST", "/api/admin/login", Map.of("key", "clave-de-prueba-larga"), BEHIND_CATALOG);
        assertThat(cookies(login)).singleElement().asString().contains("sm_admin=", "Path=/tienda/api/admin;");
    }

    /** Pide como un navegador: la raíz solo devuelve el index.html a quien acepta HTML. */
    private Response page(String path, Map<String, String> headers) {
        Map<String, String> all = new HashMap<>(headers);
        all.put("Accept", "text/html");
        return browser().send("GET", path, null, all);
    }

    private static List<String> cookies(Response response) {
        return response.headers().allValues("Set-Cookie");
    }
}
