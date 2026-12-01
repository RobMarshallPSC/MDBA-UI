(function (window) {
    "use strict";

    var API_BASE = "http://192.168.1.204:8894/web/api/";
    var NAV_ITEMS = [
        ["Home", "MDBADashboard.html"],
        ["Monthly Message", "MonthMessage.html"],
        ["Monthly Reporting Status", "ReportStatus.html"],
        ["MDBA Stats", "MDBARealStats.html"],
        ["MDBA Alerts", "Alerts.html"],
        ["Most Uptime", "MDBAUptime.html"]
    ];

    function esc(value) {
        return String(value == null ? "" : value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    function rows(payload) {
        if (Array.isArray(payload)) {
            return payload;
        }

        if (payload && Array.isArray(payload.rows)) {
            return payload.rows;
        }

        if (payload && payload.response && Array.isArray(payload.response.rows)) {
            return payload.response.rows;
        }

        return [];
    }

    function state(host, cssClass, text) {
        host.innerHTML = '<div class="state ' + cssClass + '">' + esc(text) + "</div>";
    }

    function renderTable(host, data, columns) {
        if (!data.length) {
            state(host, "empty", "No records were returned.");
            return;
        }

        var names = columns || Object.keys(data[0]);
        var html = ['<div class="table-wrap"><table><thead><tr>'];

        names.forEach(function (name) {
            html.push("<th>", esc(name), "</th>");
        });

        html.push("</tr></thead><tbody>");

        data.forEach(function (record) {
            html.push("<tr>");

            names.forEach(function (name) {
                var value = record[name];

                if (value && typeof value === "object") {
                    value = JSON.stringify(value);
                }

                html.push("<td>", esc(value), "</td>");
            });

            html.push("</tr>");
        });

        html.push("</tbody></table></div>");
        host.innerHTML = html.join("");
    }

    async function doh(operation, options) {
        var settings = options || {};
        var request = {
            method: settings.method || "GET",
            headers: {
                Accept: "application/json",
                "Content-Type": "application/json"
            },
            cache: "no-store"
        };

        if (settings.body !== undefined) {
            request.body = JSON.stringify(settings.body);
        }

        var response = await fetch(API_BASE + encodeURIComponent(operation), request);
        var payload = await response.json();

        if (!response.ok) {
            throw new Error("HTTP " + response.status);
        }

        return payload;
    }

    function applyTheme(value) {
        if (value === "system") {
            document.documentElement.removeAttribute("data-theme");
        } else {
            document.documentElement.setAttribute("data-theme", value);
        }
    }

    function init(activeLabel) {
        var nav = document.getElementById("nav");
        var theme = document.getElementById("theme");

        NAV_ITEMS.forEach(function (item) {
            var link = document.createElement("a");
            link.href = item[1];
            link.textContent = item[0];

            if (item[0] === activeLabel) {
                link.className = "active";
            }

            nav.appendChild(link);
        });

        var saved = "system";

        try {
            saved = localStorage.getItem("mdba-theme") || "system";
        } catch (error) {
            saved = "system";
        }

        theme.value = saved;
        applyTheme(saved);

        theme.addEventListener("change", function () {
            applyTheme(theme.value);

            try {
                localStorage.setItem("mdba-theme", theme.value);
            } catch (error) {
                console.warn("Unable to save theme preference.", error);
            }
        });
    }

    window.MDBA = {
        doh: doh,
        esc: esc,
        init: init,
        renderTable: renderTable,
        rows: rows,
        state: state
    };
}(window));
