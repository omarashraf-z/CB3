import { useCamera } from '../../camera/Camera'
import { Mark } from '../../brand/Mark'
import { studio } from '../../brand/marks'
import { Skyline } from '../../city/Skyline'
import site from '../../content/site.json'
import './city.css'

const c = site.city

/**
 * SCENE 01 · THE CITY
 * Cairo from above the rooftops, the studio wordmark over it. Still: nothing moves until you scroll.
 * (Scene 02 zooms the camera from here into the building.)
 */
export function CityScene() {
  const { goTo } = useCamera()
  return (
    <section className="scene scene-city" id="scene-city" aria-labelledby="city-title">
      <Skyline className="city-sky" />
      <div className="city-copy">
        <div className="city-head">
          <p className="label">{c.kicker}</p>
          <h1 id="city-title"><Mark mark={studio} title="Cityboys Studio" className="city-wm" /></h1>
        </div>
        <div className="city-side">
          <p>{c.intro}</p>
          <div className="city-btns">
            <button type="button" className="btn btn-solid" onClick={() => goTo('work')}>{c.primary}</button>
            <button type="button" className="btn btn-line" onClick={() => goTo('studio')}>{c.secondary}</button>
          </div>
        </div>
      </div>
    </section>
  )
}
