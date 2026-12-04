document.addEventListener("DOMContentLoaded", () => {

    const categoryCanvas =
        document.getElementById("donationCategoryChart");

    const activityCanvas =
        document.getElementById("donationActivityChart");


    // Stop if this page does not contain charts.
    if (!categoryCanvas || !activityCanvas) {
        return;
    }


    /* =========================================
       DONATION CATEGORY CHART
    ========================================= */

    new Chart(categoryCanvas, {

        type: "doughnut",

        data: {

            labels: [
                "Food",
                "Clothes",
                "Books",
                "Medical"
            ],

            datasets: [

                {
                    data: [
                        125,
                        48,
                        37,
                        12
                    ]
                }

            ]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {
                    position: "bottom"
                }

            }

        }

    });


    /* =========================================
       MONTHLY ACTIVITY
    ========================================= */

    new Chart(activityCanvas, {

        type: "line",

        data: {

            labels: [
                "Apr",
                "May",
                "Jun",
                "Jul",
                "Aug",
                "Sep"
            ],

            datasets: [

                {
                    label: "Donations",

                    data: [
                        1,
                        2,
                        1,
                        3,
                        2,
                        3
                    ],

                    tension: 0.3,

                    fill: false

                }

            ]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            scales: {

                y: {

                    beginAtZero: true,

                    ticks: {
                        stepSize: 1
                    }

                }

            }

        }

    });

});