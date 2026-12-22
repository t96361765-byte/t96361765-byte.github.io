# Circles & Flairs

[View the project website](https://t96361765-byte.github.io/circles-and-flairs/)

The bilingual website presents motion reconstruction, R1 retargeting, simulation, and motion generation. All quantitative results concern geometry and timing in offline reference trajectories. The in-browser replay uses rendered poses from one 50 Hz revolution. The tracking and generation videos are simulation examples.

The website is self-contained in `circles-and-flairs/`. Serve this repository over HTTP to preview it locally. The root page links to the project subdirectory so the project URL can stay stable if a personal homepage is added later.

Fonts are bundled with their licenses. The site includes derived motion visualizations and compact chart data. It does not distribute the original footage, robot meshes, controller checkpoints, or paper source.

## Updating the project page

The section anchors are `#demos`, `#method` and `#results`. The framework uses a 2D keypoint view for the video input. The hardware photo identifies the platform. Residual diffusion and closed-loop generation are proposed stages.

In `circles-and-flairs/index.html`, the arXiv, Code and Video entries are under `#resources`. To publish a resource, add its public URL as `href` on the matching `data-resource` anchor and remove `aria-disabled` and the bilingual availability label. Keep the website repository link separate from the research code.

The five-method comparison reports median excursion across seven clips, taking the median within each clip first. The height filter reports a different statistic, the median of the worst intervals across the selected references.
